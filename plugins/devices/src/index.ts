import { devices } from './lib/integrations.ts'
import type { Feature } from '@auto-mas/plugin-sdk/server/features'

export default function createFeature(): Feature {
  return { id: 'devices', name: '主机设备', description: '控制器能力与 ADB 设备发现', component: { inject: ['mas.ui'], apply: devices } }
}
