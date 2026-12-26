import React, { Component } from 'react'
import PropTypes from 'prop-types'
import ReactPlayer from 'react-player'
import screenfull from 'screenfull'
import Controller from './Controller'
import { convertHexToRgbA } from './utils'
import './Player.css'

const defaultTheme = {
    bgColor: '#000000', textColor: '#ffffff', highlightColor: '#ff0000',
    topBarHeight: '70px', bottomBarHeight: '50px'
}

const initialPlayback = ({ url, playing }) => ({
    source: url,
    playingProp: playing,
    requested: Boolean(playing),
    playing: false,
    progress: 0,
    playedSeconds: 0,
    loadedSeconds: 0,
    duration: 0,
    ended: false
})

export default class Player extends Component {
    static propTypes = {
        url: PropTypes.oneOfType([PropTypes.string, PropTypes.array, PropTypes.object]).isRequired,
        playing: PropTypes.bool,
        width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        theme: PropTypes.object,
        metadata: PropTypes.object,
        style: PropTypes.oneOfType([PropTypes.object, PropTypes.oneOf([false])]),
        onPlay: PropTypes.func,
        onPause: PropTypes.func,
        onEnded: PropTypes.func,
        onError: PropTypes.func,
        onDuration: PropTypes.func,
        onProgress: PropTypes.func,
        progressInterval: PropTypes.number
    }

    state = { ...initialPlayback(this.props), fullscreen: false, revision: 0 }
    wrapper = React.createRef()
    player = React.createRef()

    static getDerivedStateFromProps(props, state) {
        if (props.url !== state.source) {
            return { ...initialPlayback(props), revision: state.revision + 1 }
        }
        if (props.playing !== state.playingProp) {
            return { playingProp: props.playing, requested: Boolean(props.playing) }
        }
        return null
    }

    componentDidMount() {
        if (screenfull.isEnabled) screenfull.on('change', this.onFullscreen)
    }

    componentWillUnmount() {
        if (screenfull.isEnabled) screenfull.off('change', this.onFullscreen)
    }

    onFullscreen = () => {
        this.setState({ fullscreen: screenfull.element === this.wrapper.current })
    }

    handleClickFullscreen = () => {
        if (screenfull.isEnabled) screenfull.toggle(this.wrapper.current)
    }

    handleKeyDown = event => {
        // Buttons and the timeline have their own native keyboard behavior.
        if (event.target !== event.currentTarget || event.altKey || event.metaKey || event.ctrlKey) return
        switch (event.key) {
        case ' ':
            if (!event.repeat) this.playPause()
            break
        case 'ArrowLeft':
        case 'ArrowRight':
            this.setSeek(this.state.playedSeconds + (event.key === 'ArrowLeft' ? -3 : 3))
            break
        default:
            return
        }
        event.preventDefault()
    }

    setSeek = seconds => {
        const duration = this.state.duration
        if (!this.player.current || !Number.isFinite(seconds) || !(duration > 0)) return
        const time = Math.max(0, Math.min(seconds, duration))
        this.player.current.seekTo(time, 'seconds')
        this.setState({ playedSeconds: time, progress: time / duration, ended: false })
    }

    playPause = () => {
        if (this.state.ended) this.setSeek(0)
        this.setState(state => ({ requested: !state.requested }))
    }

    render() {
        const { width = 640, height, style, metadata, theme: overrides, url, progressInterval = 100, ...rest } = this.props
        const theme = { ...defaultTheme, ...overrides }
        const { revision, requested, fullscreen } = this.state
        const sizing = fullscreen ? { width: '100%', height: '100%' } :
            { width, height, aspectRatio: height == null ? '16 / 9' : undefined, ...style }
        const wrapperStyle = {
            ...sizing,
            '--highlight-color': theme.highlightColor,
            '--icon-focus-color': convertHexToRgbA(theme.highlightColor, 0.4),
            '--background-color': theme.bgColor
        }

        // A late callback from the preceding source must not update the new clock.
        const forward = (name, update) => (...args) => {
            if (revision !== this.state.revision || !this.wrapper.current) return
            this.setState(update(...args))
            this.props[name]?.(...args)
        }
        return (
            <div className="player-wrapper" ref={this.wrapper} style={wrapperStyle}
                role="group" aria-label="Media player" tabIndex={0} onKeyDown={this.handleKeyDown}>
                <ReactPlayer {...rest} key={revision} ref={this.player} url={url} playing={requested}
                    className="react-player" width="100%" height="100%" progressInterval={progressInterval}
                    onPlay={forward('onPlay', () => ({ playing: true, requested: true, ended: false }))}
                    onPause={forward('onPause', () => ({ playing: false, requested: false }))}
                    onDuration={forward('onDuration', value => ({ duration: Number.isFinite(value) ? value : 0 }))}
                    onProgress={forward('onProgress', data => ({
                        progress: data.played,
                        playedSeconds: data.playedSeconds,
                        loadedSeconds: Math.max(0, data.loadedSeconds - data.playedSeconds)
                    }))}
                    onEnded={forward('onEnded', () => ({ playing: false, requested: false, ended: true }))}
                    onError={forward('onError', () => ({ playing: false, requested: false }))} />
                <Controller theme={theme} metadata={metadata || {}}
                    playPause={this.playPause} handleClickFullscreen={this.handleClickFullscreen}
                    playerState={this.state} setSeek={this.setSeek} fullscreenEnabled={screenfull.isEnabled} />
            </div>
        )
    }
}
