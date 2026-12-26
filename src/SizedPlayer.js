import React from 'react'
import PropTypes from 'prop-types'
import Player from './Player'

export function parseAspectRatio(ratio) {
    const parts = typeof ratio === 'string' ? ratio.split(':').map(Number) : []
    return parts.length === 2 && parts.every(n => Number.isFinite(n) && n > 0) ? parts : [16, 9]
}

export default function SizedPlayer({ aspectRatio, style, ...props }) {
    const [width, height] = parseAspectRatio(aspectRatio)
    return <Player width="100%" {...props} style={{ aspectRatio: `${width} / ${height}`, ...style }} />
}

SizedPlayer.propTypes = { aspectRatio: PropTypes.string, style: PropTypes.object }
