# react-media-viewer

A React 17/18 media player with a local file demo, a keyboard-accessible timeline,
and playback callbacks. Built on [react-player](https://www.npmjs.com/package/react-player).

[Dependencies](package.json) · [Tests](test) · [Source](src)

## Try two local videos

Open [the demo](https://voidful.github.io/react-media-viewer/) or build it locally.
You only need two short MP4 or WebM clips your browser supports.

1. Select **Choose files**, then pick both files in the same dialog. Local files
   use browser object URLs and are never uploaded by the demo.
2. Play the first clip for a few seconds, pause, then press **Next**.
   Check for **2 of 2 · Paused**, the second filename and a clock starting at `00:00`.
3. Play the second clip, then choose **Previous** while it is playing.
   The first clip should begin at zero and continue playing. The browser may
   require another press of Play if it blocks automatic playback.

Use the URL field to load a hosted resource instead. That mode contacts its provider.

### Run from a checkout

Use Node.js 22 and Yarn Classic 1.22. In the repository root:

```sh
yarn install --frozen-lockfile --ignore-scripts
yarn test --runInBand
yarn run demo
python3 -m http.server 8000 --bind 127.0.0.1 --directory build
```

Open [localhost:8000](http://localhost:8000). `yarn run release` builds the package
in `dist/`. `npm pack` creates a local tarball you can install in another project.
Installing from npm uses the last published version, which may differ from this checkout.

## Use the component

Install a published build with `npm install react-media-viewer`, or install a local
tarball with `npm install /path/to/react-media-viewer-1.1.0.tgz`.
With `video.mp4` in your app's public directory, the smallest example is:

```jsx
import React from 'react'
import Player from 'react-media-viewer'

export default function Video() {
    return <Player url="/video.mp4" />
}
```

### Switch sources

Put `first.mp4` and `second.mp4` in that directory. No remount key is required.
Changing `url` resets the clock, duration and seek position. Playback follows
the new `playing` value. A late callback from an earlier file is ignored.

```jsx
import React, { useState } from 'react'
import Player from 'react-media-viewer'

const files = ['/first.mp4', '/second.mp4']

export default function Playlist() {
    const [index, setIndex] = useState(0)
    const [playing, setPlaying] = useState(false)
    return (
        <>
            <Player url={files[index]} width="100%" playing={playing}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)} />
            <button onClick={() => setIndex(1 - index)}>
                {index === 0 ? 'Next' : 'Previous'}
            </button>
        </>
    )
}
```

Focus the player and press Space to play or pause. Left and Right move by
three seconds. The timeline also accepts Home and End. Controls and text inputs
elsewhere keep their own shortcuts. Seeking while paused stays paused.

## Props

| Prop | Behavior | Default |
| --- | --- | --- |
| `url` | Required source URL | — |
| `width` | Number in pixels or CSS size, capped at the parent width | `640` |
| `height` | Number in pixels or CSS size | 16:9, 360px at 640px wide |
| `style` | Wrapper style object | `{}` |
| `playing` | Initial play request and later prop changes | `false` |
| `metadata` | Optional `title` and `subtitle` | `{}` |
| `theme` | Partial overrides for `bgColor`, `textColor`, `highlightColor`, `topBarHeight` and `bottomBarHeight` | Black, white, red, 70px, 50px |
| `progressInterval` | Milliseconds between progress callbacks | `100` |

Playback props such as `muted`, `onProgress`, `onDuration`, `onEnded` and `onError`
are passed through to react-player. For a responsive custom ratio, use the
named export `<SizedPlayer url="/video.mp4" aspectRatio="4:3" />`.

## Provider examples

These third-party examples depend on provider availability and browser codec support.

Source | demo link
---- | -----------
`YouTube`| https://www.youtube.com/watch?v=oUFJJNQGwhk
`SoundCloud` | https://soundcloud.com/miami-nights-1984/accelerated
`Facebook` | https://www.facebook.com/facebook/videos/10153231379946729/
`Vimeo` | https://vimeo.com/90509568
`Twitch` | https://www.twitch.tv/videos/106400740
`Streamable` | https://streamable.com/moo
`Wistia` | https://home.wistia.com/medias/e4a27b971d
`DailyMotion` | https://www.dailymotion.com/video/x5e9eog
`Mixcloud` | https://www.mixcloud.com/mixcloud/meet-the-curators/
`Vidyard` | https://video.vidyard.com/watch/YBvcF2BEfvKdowmfrRwk57
`mp4` | https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4
`webm` | https://test-videos.co.uk/vids/bigbuckbunny/webm/vp8/360/Big_Buck_Bunny_360_10s_1MB.webm
`ogv` | https://filesamples.com/samples/video/ogv/sample_640x360.ogv
`mp3` | https://storage.googleapis.com/media-session/elephants-dream/the-wires.mp3
`HLS(m3u8)` | https://bitdash-a.akamaihd.net/content/MI201109210084_1/m3u8s/f08e80da-bf1d-4e3d-8899-f0f6155f6efa.m3u8
`DASH(mpd)` | http://dash.edgesuite.net/envivio/EnvivioDash3/manifest.mpd

## Acknowledgments

Inspired by [react-themed-player](https://github.com/vivek-nutcrackerz/react-themed-player).
