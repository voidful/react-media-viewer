import React from 'react'
import PropTypes from 'prop-types'
import { convertHexToRgbA, formatSecsToHMS } from './utils'
import { FaPlay, FaPause, FaUndo, FaRedo } from 'react-icons/fa'
import { BiFullscreen, BiExitFullscreen } from 'react-icons/bi'

export default function ControllerBottomBar({ theme, playPause, playerState, setSeek, handleClickFullscreen, fullscreenEnabled }) {
    const { duration, playedSeconds, fullscreen, playing, ended } = playerState
    const time = ended ? duration : playedSeconds
    const bg = convertHexToRgbA(theme.bgColor, 0.92)
    const bar = {
        background: `linear-gradient(to top, ${bg} 70%, transparent)`,
        color: theme.textColor,
        minHeight: theme.bottomBarHeight
    }
    const clock = `${formatSecsToHMS(time)} / ${formatSecsToHMS(duration)}`
    const button = (label, action, icon, disabled = false) => (
        <button type="button" className="rtl-controls-bottom-bar-button" aria-label={label}
            title={label} onClick={action} disabled={disabled}>{icon}</button>
    )

    return (
        <div className="rtl-controls-bottom-bar" style={bar}>
            <input aria-label="Seek" className="rtl-timeline" type="range" min="0" max={duration}
                step="any" value={Math.min(time, duration)} aria-valuetext={clock} disabled={!duration}
                onChange={event => setSeek(Number(event.target.value))} />
            <div className="rtl-controls-bottom-bar-buttons">
                {button(playing ? 'Pause' : 'Play', playPause, playing ? <FaPause /> : <FaPlay />)}
                {button('Back 10 seconds', () => setSeek(time - 10), <FaUndo />, !duration)}
                {button('Forward 10 seconds', () => setSeek(time + 10), <FaRedo />, !duration)}
                <span className="rtl-controls-bottom-bar-time">{clock}</span>
                {fullscreenEnabled && button(fullscreen ? 'Exit fullscreen' : 'Enter fullscreen',
                    handleClickFullscreen, fullscreen ? <BiExitFullscreen /> : <BiFullscreen />)}
            </div>
        </div>
    )
}

ControllerBottomBar.propTypes = {
    theme: PropTypes.object.isRequired,
    playPause: PropTypes.func.isRequired,
    playerState: PropTypes.object.isRequired,
    setSeek: PropTypes.func.isRequired,
    handleClickFullscreen: PropTypes.func.isRequired,
    fullscreenEnabled: PropTypes.bool
}
