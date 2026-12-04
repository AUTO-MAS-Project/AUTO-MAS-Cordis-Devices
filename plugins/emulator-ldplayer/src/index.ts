import type { Feature } from '@auto-mas/plugin-sdk/server/features'
import type { TargetHost, Emulators } from '@auto-mas/plugin-sdk/server/targets'
import { managerCommand, NativeEmulator } from '../../../shared/emulator-managers.ts'

const kind = 'ldplayer' as const
const driver = {
  label: '雷电模拟器',
  discovery: { commands: ["ldconsole.exe","dnconsole.exe","LDPlayer9/ldconsole.exe","LDPlayer64/ldconsole.exe"], roots: ["LDPlayer","leidian"] },
  requiresBooted: true,
  command: (command?: string) => managerCommand(kind, command),
  manager: (command: string, host: TargetHost) => new NativeEmulator(kind, managerCommand(kind, command), host),
}

export default function createFeature(): Feature {
  return { id: 'emulator-ldplayer', name: driver.label, description: '通过原生管理程序发现并管理'+driver.label+'实例', component: {
    inject: ['mas.emulators'], apply(ctx) {
      const emulators = ctx.get('mas.emulators') as Emulators
      ctx.effect(() => emulators.registerNative ? emulators.registerNative(kind, driver) : emulators.register(kind))
    },
  } }
}
