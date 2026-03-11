import { useNetwork, useOnline } from '@vueuse/core'
import { computed, ref } from 'vue'

/**
 * 网络状态监控 composable
 * 提供详细的网络状态信息和离线检测
 */
export function useNetworkStatus() {
  const online = useOnline()
  const network = useNetwork()

  const lastOnlineTime = ref<Date | null>(online.value ? new Date() : null)
  const lastOfflineTime = ref<Date | null>(!online.value ? new Date() : null)

  // 网络连接质量
  const connectionQuality = computed(() => {
    if (!online.value)
      return 'offline'

    const downlink = network.downlink?.value || 0
    const rtt = network.rtt?.value || 0

    if (downlink >= 10 && rtt < 100)
      return 'excellent'
    if (downlink >= 5 && rtt < 200)
      return 'good'
    if (downlink >= 1.5 && rtt < 500)
      return 'fair'
    return 'poor'
  })

  // 网络状态摘要
  const networkSummary = computed(() => ({
    isOnline: online.value,
    isOffline: !online.value,
    connectionType: network.type?.value || 'unknown',
    effectiveType: network.effectiveType?.value || 'unknown',
    downlink: network.downlink?.value || 0,
    rtt: network.rtt?.value || 0,
    quality: connectionQuality.value,
    lastOnline: lastOnlineTime.value,
    lastOffline: lastOfflineTime.value,
  }))

  return {
    online,
    connectionQuality,
    networkSummary,
    lastOnlineTime,
    lastOfflineTime,
  }
}
