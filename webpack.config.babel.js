const path = require('path')
const webpack = require('webpack')

module.exports = {
    mode: 'production',
    entry: './src/index.js',
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: 'media-viewer.js',
        library: { name: 'react-media-viewer', type: 'umd' },
        globalObject: 'this',
        clean: true
    },
    externals: {
        react: { commonjs: 'react', commonjs2: 'react', amd: 'react', root: 'React' },
        'react-dom': { commonjs: 'react-dom', commonjs2: 'react-dom', amd: 'react-dom', root: 'ReactDOM' }
    },
    module: {
        rules: [
            { test: /\.js$/, include: path.join(__dirname, 'src'), use: 'babel-loader' },
            { test: /\.css$/, use: ['style-loader', 'css-loader'] }
        ]
    },
    plugins: [new webpack.optimize.LimitChunkCountPlugin({ maxChunks: 1 })]
}
