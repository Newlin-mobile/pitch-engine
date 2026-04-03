module.exports = {
  apps: [{
    name: 'pitch-engine',
    script: 'node_modules/.bin/next',
    args: 'start',
    cwd: '/root/projects/pitch-engine',
    env: {
      NODE_ENV: 'production',
      PORT: 3006,
    },
  }],
}
