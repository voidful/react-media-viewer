const path = require('path')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const library = require('./webpack.config.babel')

module.exports = {
    mode: 'production',
    entry: './src/demo/index.js',
    output: {
        path: path.resolve(__dirname, 'build'),
        filename: 'viewer.[contenthash:8].js',
        clean: true
    },
    module: library.module,
    plugins: [new HtmlWebpackPlugin({ template: './src/demo/index.html' })]
}
