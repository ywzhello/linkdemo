import { defineStore } from "pinia";
import { getThingList, type ThingItem } from '@/api/homethinglist'

export const useThinglistStore = defineStore('thinglist', {
  state() {
    return {
      thinglist: [] as ThingItem[],
    }
  },
  actions: {
    async loadThingList() {
      try {
        const result = await getThingList()
        this.thinglist = result
      } catch (error) {
        if (error instanceof Error) {
          // console.error(error.message)
          alert(error.message)
        }
      }
    },
    updateDeviceSwitches(deviceid: string, switches: ThingItem['switches']) {
      // 
      const target = this.thinglist.find((item) => {
        return item.id === deviceid
      })
      if (target) {
        target.switches = switches
      }
    },
    // 弹窗点击事件触发先修改本地按钮状态
    changeswitch(deviceid: string, outlet: number) {
      // 要从thinglist里面找到我点击的那个按钮对应的通道修改那个switch值
      const device = this.thinglist.find((item) => {
        return item.id === deviceid
      })

      const targetSwitch = device?.switches.find((item) => {
        return item.outlet === outlet
      })

      if (!targetSwitch) {
        return
      }
      targetSwitch.switch = targetSwitch.switch === 'on' ? 'off' : 'on'

    }

  }
}) 