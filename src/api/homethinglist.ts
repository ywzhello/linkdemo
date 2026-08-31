import api from "@/utils/axios";

// 接口,限制thinglist
export interface ThingItem {
  name: string
  logo: string
  id: string

  switches: Array<{ switch: string; outlet: number }>
  itemType: number
  online: boolean
  staMac: string
  brandName: string
  ui: string
}


// 发get请求
export const getThingList = async () => {
  // 请求接口把返回的对象存入 res
  const res = await api.get('/v2/device/thing')
  // console.log( res)

  return res.data.thingList.map((item: any) => ({
    name: item.itemData.name,
    logo: item.itemData.brandLogo,
    id: item.itemData.deviceid,
    itemType: item.itemType,
    switches: item.itemData.params.switches ?? [],
    online: item.itemData.online,
    staMac: item.itemData.extra?.staMac ?? '未知',
    ui: item.itemData.extra?.ui ?? '未知',
    brandName: item.itemData.brandName,
  }))
  // console.log(thinglist)
}

