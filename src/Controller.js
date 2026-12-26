import React from 'react'
import PropTypes from 'prop-types'
import ControllerBottomBar from './ControllerBottomBar'
import ControllerTopBar from './ControllerTopBar'

export default function Controller({ theme, metadata, playerState, ...actions }) {
    return (
        <div className={'rtl-controls-container' + (playerState.playing ? ' is-playing' : '')}>
            {(metadata.title || metadata.subtitle) &&
                <ControllerTopBar theme={theme} title={metadata.title} subtitle={metadata.subtitle} />}
            <ControllerBottomBar theme={theme} playerState={playerState} {...actions} />
        </div>
    )
}

Controller.propTypes = {
    theme: PropTypes.object.isRequired,
    metadata: PropTypes.object.isRequired,
    playerState: PropTypes.object.isRequired
}
