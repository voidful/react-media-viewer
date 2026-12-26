import React, { useEffect, useState } from 'react'
import Player from '../index'
import './App.css'

export default function App() {
    const [items, setItems] = useState([])
    const [index, setIndex] = useState(0)
    const [url, setUrl] = useState('')
    const [error, setError] = useState('')
    const [playing, setPlaying] = useState(false)
    const current = items[index]

    useEffect(() => () => {
        items.filter(item => item.local).forEach(item => URL.revokeObjectURL(item.url))
    }, [items])

    function load(next) {
        if (!next.length) return
        setItems(next)
        setIndex(0)
        setPlaying(false)
        setError('')
    }

    function openFiles(event) {
        const files = Array.from(event.target.files)
        load(files.map(file => ({ url: URL.createObjectURL(file), name: file.name, local: true })))
        event.target.value = ''
        if (files.length) setUrl('')
    }

    function openLink(event) {
        event.preventDefault()
        try {
            const link = new URL(url.trim())
            if (link.protocol === 'https:' || link.protocol === 'http:') {
                load([{ url: link.href, name: link.hostname }])
                return
            }
        } catch {
            // Keep the current playlist if the address is incomplete.
        }
        setError('Enter an HTTP or HTTPS media URL, including the protocol.')
    }

    function select(next) {
        setError('')
        setIndex(next)
    }

    return (
        <main className={current ? 'demo queued' : 'demo'}>
            <header>
                <span className="eyebrow">REACT MEDIA VIEWER</span>
                <h1>Play your files</h1>
                <p>Choose two local videos to try switching between them. Files stay in this tab.</p>
            </header>
            <div className="sources">
                <label className="pick-files">
                    Choose files
                    <input type="file" accept="audio/*,video/*" multiple onChange={openFiles} />
                </label>
                <span className="or">or</span>
                <form onSubmit={openLink}>
                    <input type="text" inputMode="url" aria-label="Media URL" placeholder="https://…" value={url}
                        onChange={event => setUrl(event.target.value)} />
                    <button type="submit" disabled={!url.trim()}>Open URL</button>
                </form>
            </div>
            {error && <p role="alert">{error}</p>}
            {current ? (
                <>
                    <div className="screen">
                        <Player url={current.url} width="100%" playing={playing}
                            theme={{ highlightColor: '#9de6d3' }}
                            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                            onEnded={() => setPlaying(false)}
                            onError={() => {
                                setPlaying(false)
                                setError('This item could not play. Check the format or URL, or choose another file.')
                            }} />
                    </div>
                    <nav aria-label="Playlist">
                        <button disabled={index === 0} onClick={() => select(index - 1)}>Previous</button>
                        <div className="playing" role="status">
                            <span>{index + 1} of {items.length} · {playing ? 'Playing' : 'Paused'}</span>
                            <strong dir="auto">{current.name}</strong>
                        </div>
                        <button disabled={index + 1 >= items.length} onClick={() => select(index + 1)}>Next</button>
                    </nav>
                    <p className="hint">Switching starts the new file at zero. Pause first to inspect its first frame.</p>
                </>
            ) : (
                <div className="empty">
                    <svg viewBox="0 0 80 64" aria-hidden="true">
                        <rect x="5" y="7" width="58" height="40" rx="6" />
                        <rect x="16" y="17" width="58" height="40" rx="6" />
                        <path d="M40 29 L53 37 L40 45Z" />
                    </svg>
                    <strong>No media selected</strong>
                    <span>Choose a file above or open a media URL.</span>
                </div>
            )}
        </main>
    )
}
