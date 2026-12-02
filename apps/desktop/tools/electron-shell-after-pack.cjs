const { join } = require('node:path')
const { lstat, unlink } = require('node:fs/promises')

module.exports = async context => {
  const isMac = context.electronPlatformName === 'darwin'
  const resources = isMac
    ? join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`, 'Contents', 'Resources')
    : join(context.appOutDir, 'resources')
  await unlink(join(resources, 'default_app.asar')).catch(error => {
    if (error.code !== 'ENOENT') throw error
  })
  const executableName = isMac ? 'weflow-lite-runtime-release' : 'weflow-lite-runtime-release.exe'
  const runtime = join(resources, 'runtime-payload', executableName)
  const info = await lstat(runtime)
  if (!info.isFile() || info.isSymbolicLink() || info.size < 1) {
    throw new Error('LITE_RUNTIME_PAYLOAD_REJECTED')
  }
  if (isMac && (info.mode & 0o111) === 0) {
    throw new Error('LITE_RUNTIME_PAYLOAD_REJECTED')
  }
}
