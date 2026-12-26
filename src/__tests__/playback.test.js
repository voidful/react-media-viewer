import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import Player from '../index'

let mockProps
const mockSeek = jest.fn()

jest.mock('react-player', () => {
    const React = require('react')
    return React.forwardRef(function Media(props, ref) {
        mockProps = props
        React.useImperativeHandle(ref, () => ({ seekTo: mockSeek }))
        return null
    })
})

let div
function render(props) {
    act(() => { ReactDOM.render(<Player url="one.mp4" {...props} />, div) })
}
function button(name) { return div.querySelector('button[aria-label="' + name + '"]') }

beforeEach(() => {
    mockSeek.mockClear()
    div = document.body.appendChild(document.createElement('div'))
})
afterEach(() => {
    act(() => { ReactDOM.unmountComponentAtNode(div) })
    div.remove()
})

test('requested playback follows prop changes and changing source resets the clock', () => {
    render({ playing: true })
    expect(mockProps.playing).toBe(true)
    act(() => {
        mockProps.onPlay()
        mockProps.onDuration(60)
        mockProps.onProgress({ playedSeconds: 13, played: 13 / 60, loadedSeconds: 20 })
    })
    expect(div.textContent).toContain('00:13 / 01:00')
    render({ playing: false })
    expect(mockProps.playing).toBe(false)
    render({ url: 'two.mp4', playing: false })
    expect(div.textContent).toContain('00:00 / 00:00')
    expect(div.querySelector('input[type=range]').disabled).toBe(true)
})

test('a late notification from an old item cannot update the new item', () => {
    const first = jest.fn()
    const next = jest.fn()
    render({ onPlay: first })
    const late = mockProps.onPlay
    render({ url: 'two.mp4', onPlay: next })
    act(() => { late() })
    expect(first).not.toHaveBeenCalled()
    expect(next).not.toHaveBeenCalled()
    expect(mockProps.playing).toBe(false)
    act(() => { mockProps.onPlay() })
    expect(next).toHaveBeenCalledTimes(1)
})

test('seeking clamps to the file while paused, and replay returns to zero', () => {
    render({})
    act(() => { mockProps.onDuration(4) })
    act(() => { button('Back 10 seconds').click() })
    expect(mockSeek).toHaveBeenLastCalledWith(0, 'seconds')
    act(() => { button('Forward 10 seconds').click() })
    expect(mockSeek).toHaveBeenLastCalledWith(4, 'seconds')
    expect(mockProps.playing).toBe(false)
    act(() => { mockProps.onEnded() })
    act(() => { button('Play').click() })
    expect(mockSeek).toHaveBeenLastCalledWith(0, 'seconds')
    expect(mockProps.playing).toBe(true)
})

test('no global shortcuts or theme leaks', () => {
    const oldColor = document.documentElement.style.getPropertyValue('--highlight-color')
    render({ theme: { highlightColor: '#37a' } })
    expect(document.documentElement.style.getPropertyValue('--highlight-color')).toBe(oldColor)
    const event = () => new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })
    act(() => { window.dispatchEvent(event()) })
    expect(mockProps.playing).toBe(false)
    act(() => { div.querySelector('.player-wrapper').dispatchEvent(event()) })
    expect(mockProps.playing).toBe(true)
})
