const path = require('path');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const glob = require('glob');

// Discover all test entry points — output as flat name (basename only)
const entries = glob.sync('./src/tests/**/*.test.ts').reduce((acc, file) => {
  const name = path.basename(file).replace(/\.ts$/, '');
  acc[name] = path.resolve(__dirname, file);
  return acc;
}, {});

// Tools: runnable k6 scripts that are not tests
glob.sync('./src/tools/**/*.ts').forEach((file) => {
  const name = path.basename(file).replace(/\.ts$/, '');
  entries[name] = path.resolve(__dirname, file);
});

module.exports = {
  mode: 'production',
  entry: entries,
  output: {
    path: path.resolve(__dirname, 'dist'),
    libraryTarget: 'commonjs',
    filename: '[name].js',
  },
  resolve: {
    extensions: ['.ts', '.js'],
    alias: {
      '@contracts': path.resolve(__dirname, 'src/contracts'),
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@config': path.resolve(__dirname, 'src/config'),
    },
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  target: 'web',
  externals: /^(k6|https?:\/\/)(\/.*)?/,
  plugins: [new CleanWebpackPlugin()],
  stats: {
    colors: true,
  },
  optimization: {
    minimize: false,
  },
};
