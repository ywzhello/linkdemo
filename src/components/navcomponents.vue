<script setup lang="ts">

import { ref,reactive,onMounted } from 'vue';
import api from '@/utils/axios'
interface UserInfo {
  phoneNumber: string
  apikey: string
  countryCode: string
  ipCountry:string
  wxServiceId:string
  nickname:string
  email:string
  accountLevel:number
}
const userlist = ref<UserInfo | null>(null)
const fetchusers = async()=>{
  const userres = await api.get('/v2/user/profile')
  console.log(userres)
  userlist.value = userres.data.user
}

const homelist = reactive([
  {id:1,name:"未分配"},
  {
    id:2,name:"客厅"
  },
  {
    id:3,name:"卧室"
  },
  {
    id:4,name:"其他"
  }
  ])

  const selectedId= ref<number | null>()
  function colorClick(id:number){
      selectedId.value = id;
  }
const iscontent= ref<boolean>(true)
const oniscontent = ()=>{
  iscontent.value = !iscontent.value
}
const uniscontent = ()=>{
  iscontent.value = !iscontent.value
}
onMounted(()=>{
  fetchusers()
})
</script>

<template>
  <div class="nav">
    <div class="nav-logo">
      <img src='../prc/logo.png' alt="">
    <div class="nav-img-font">demo</div>
    </div>
    <div class="nav-1">
      <div class="nav-list" >
        <div class="nav-list-Content iconfont icon-home" :class="{active:iscontent === true}" @click="oniscontent"></div>
        <div class="nav-list-Content iconfont icon-user" :class="{active:iscontent === false}" @click="uniscontent"></div>
      </div>
      <div class="nav-main">
        <div v-if="iscontent === true">
          <div style="margin-left: 20px; margin-bottom: 20px;">我的家</div>
          <ul>
            <li  v-for="item in homelist" :key="item.id" class="nav-li" :class="{ active: selectedId === item.id }" @click="colorClick(item.id)">
              <div class="nav-li-font">
                {{ item.name }}
              </div>
            </li>
          </ul>
        </div>
        <div v-if="iscontent ===false">
          <div class="user">用户信息</div>
          <div class="user-list " ><div class="iconfont icon-dianhua">&nbsp;手机号：</div><div>{{ userlist?.phoneNumber|| '未绑定' }}</div></div>
          <div class="user-list"><div  class="iconfont icon-Host_country">&nbsp;所在国家：</div><div>{{ userlist?.ipCountry|| '未绑定' }}</div></div>
          <div class="user-list"><div >&nbsp;用户昵称：</div><div>{{ userlist?.nickname|| '未绑定' }}</div></div>
          <div class="user-list"><div class="iconfont icon-weixin">&nbsp;绑定的微信</div><div>{{ userlist?.wxServiceId|| '未绑定' }}</div></div>
          <div  class="user-list"><div class="iconfont icon-youxiang">&nbsp;用户邮箱</div><div>{{  userlist?.email|| '未绑定'  }}</div></div>
          
        </div>
      </div>
    </div>
  </div>

</template>

<style scoped>
  .nav{
    width: 350px;
    height:95vh;
    overflow: hidden;
    background-color: white;
    box-shadow: 20px 0 50px -26px #0000001a;
    border-radius: 20px;
    position:fixed
  }
.nav-logo{
  height: 100px;
  line-height: 100px;
   overflow: hidden;

padding: 30px;
display: flex;
}
.nav-1{
  display: flex;
  width: 100%;
  height: 100%;

}
.nav-list{
  height: 100%;
  width: 70px;
 border-right: 0.5px solid rgb(190, 188, 188);
}
.nav-list-Content{
  height: 70px;
  width: 70px;
  line-height: 70px;
  text-align: center; 
  transition: 0.5s;
  font-size: 30px;
}
.nav-list-Content:hover{
  background-color:#bedbf7be;
}
.nav-main{
  flex:1;
  padding: 10px;
}
.nav-li{
  height: 40px;
  line-height: 40px;
  margin-top: 10px;
}
.nav-li-font{
    margin-left: 40px;
}
.nav-li:hover{
  background-color:#bedbf7be;
}
.active{
 background-color:#bedbf7be;
}
img{
    height: 50px;
}
.nav-img-font{
    height: 50px;
    line-height: 50px;
    margin-left: 20px;
    font-size: 30px;
}
.user-list{
  display: flex;
  margin-top: 30px;
  justify-content: space-between;
  height: 30px;
  border-bottom: dashed 1px rgba(179, 178, 178, 0.877);
  padding-left: 10px;
  padding-right: 10px;
}
</style>
