import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import type { Context } from 'cordis'
import type { Row } from '@auto-mas/plugin-sdk/server/storage'
import type { UiRegistry } from '@auto-mas/plugin-sdk/server/ui'
const exec = promisify(execFile)

export function devices(ctx: Context) {
  const ui = ctx.get('mas.ui') as UiRegistry
  ui.panel(ctx, 'devices', [
    { type: 'metrics', title: '控制器能力', query: 'devices.capabilities' },
    { type: 'table', title: '已连接设备', query: 'devices.adb', columns: [{ key: 'id', label: '设备序列号' }, { key: 'status', label: '状态' }, { key: 'details', label: '详情' }] },
    { type: 'form', title: '扫描 ADB 设备', action: 'devices.scan', result: true, fields: [{ key: 'adb', label: 'ADB 路径（留空使用 PATH）' }] },
  ], {
    'devices.capabilities': () => [
      { label: '主机', value: process.platform }, { label: 'ADB', value: '可配置' },
      { label: 'Win32', value: process.platform === 'win32' ? '支持' : '仅 Windows' },
    ],
    'devices.adb': () => latest,
  }, {
    'devices.scan': async input => {
      const adb = typeof input.adb === 'string' && input.adb.trim() || 'adb'
      const { stdout } = await exec(adb, ['devices', '-l'], { timeout: 10000, windowsHide: true })
      latest = stdout.split(/\r?\n/).flatMap(line => {
        const match = line.match(/^(\S+)\s+(device|offline|unauthorized|recovery|sideload|bootloader)\b\s*(.*)$/)
        return match ? [{ id: match[1], status: match[2], details: match[3] }] : []
      })
      return { count: latest.length }
    },
  })
  let latest: Row[] = []
}
