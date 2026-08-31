<script setup lang="ts">
import { ref} from 'vue';
import { sendSwitch } from '@/api/ws'
import { useThinglistStore } from '@/stores/thinglist'
const thinglistStore = useThinglistStore()
// 子传父当点击的时候触发closetc事件,通知父组件触发 closetc 事件执行cltc函数改变isshow的值关闭弹窗
const emit = defineEmits(['closetc'])
// 接受父亲传来的数据list是父组件中thinglist这个数组里的每一项、isshow是否显示弹窗
const props = defineProps(['list','isshow'])

// 控制详细信息渲染
const details = ref<boolean | undefined>(true)
const  ondetails = ()=>{
    details.value = !details.value
}
const onchange=(outlet:number)=>{
    // 修改本地switch值，控制按钮渲染
thinglistStore.changeswitch(props.list.id,outlet)
// 发送ws。send通知服务器修改
sendSwitch(props.list.id,props.list.switches)
}
</script> 
<template>
    <Teleport to="body">
        <Transition name="Animation">
            <div v-if="isshow">
             <div class="tc">
                    <div class="tc-card" v-if="details">
                        <div class="tc-head">
                            <button class="deta" @click="ondetails">
                                查看详情
                            </button>
                            <div class="tc-font">{{ list.name }}</div>
                            <div class="tc-close iconfont icon-guanbi" @click="emit('closetc')" ></div>
                        </div>
                        <div  class="tc-allbtn" v-if="list.online === true">
                            <div class="tc-btn"  v-for="(value,index) in list.switches" :key="value.outlet" >
                                <div class="tc-btn-1"  :class="{ 'btn-on':value.switch === 'on' }" @click="onchange(value.outlet)"></div>
                            </div>
                        </div>
                        <div v-else class="nofind">
                        <div>-------当前设备离线--------</div>
                        </div>
                    </div> 
                    <div v-else class="tc-card-details">
                        <div class="tc-head">
                            <button class="deta" @click="ondetails">
                                返回
                            </button>
                            <div class="tc-font">{{ list.name }}</div>
                            <div class="tc-close iconfont icon-guanbi" @click="emit('closetc')"></div>
                        </div>
                        <div class="detail">
                            <div class="detail-font">MAC地址 :{{ list.staMac }}</div>
                            <div class="detail-font">生产厂商：{{ list.brandName }}</div>
                            <div class="detail-font">名称：{{ list.ui }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
<style scoped>
.Animation-enter-active,
.Animation-leave-active {
  transition: all 0.3s ease; 
}
.Animation-enter-from,
.Animation-leave-to {
  opacity: 0;

}
.tc{
     will-change: backdrop-filter, opacity;
    height: 100vh;
    width: 100vw;
    background-color:rgba(255, 255, 255, 0.8);

    position: fixed;
    top: 0%;
    left: 0%;
    display: flex;
    align-items: center;

}
.tc-card{
    height: 750px;
    width: 550px;
    background-color: white;
    margin: 0 auto;
    border-radius: 30px;
    box-shadow: 1px 2px 15px 10px rgba(0,0,0,0.1);
   
}
.tc-head{
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100px;
}
.deta{
    height: 50px;
    width: 100px;
    border-radius: 20px;
    border: solid 1px aqua;
     box-shadow: inset 1px 2px 10px  rgba(0,0,0,0.1);
    background-color: #fff;
}
.tc-font{
    font-size:20px;
    text-align: center;
    width: 300px;
    line-height: 100px;
    border-bottom: solid 1px aqua;
}
.tc-close{
    height: 50px;
    line-height:50px;
    text-align: center;
    width: 100px;
    font-size:30px;
    cursor: pointer; 
    padding-left: 10px;
}
.tc-allbtn{
    display: flex;
    justify-content: space-around;
}
.tc-btn{
    height: 200px;
    width: 100px;
    padding: 10px;
    margin-top: 200px;
    border-radius: 50px;
    box-shadow: inset 1px 2px 15px 10px rgba(0,0,0,0.1);
}
.tc-btn-1{
    height: 90px;
    width: 80px;
    /* background-color: gray; */
    border-radius: 60px;
    box-shadow: inset 1px 2px 10px 5px rgba(14, 67, 102, 0.1);
cursor: pointer; 
    animation-name: btnoff;
    animation-duration: 1s;
     animation-fill-mode: forwards;
}
@keyframes btnoff {
    0%{
 transform: translateY(10px); 
    }
    20%{
        transform: translateY(0px); 
        background-color:  #47a0f396;
    }
  70%{
        transform: translateY(90px); 
    }
    100%{
        transform: translateY(80px);
        background-color:  gray;
    }
}
.btn-on{
     height: 90px;
    width: 80px;
    /* background-color:gray; */
    border-radius: 60px;
    box-shadow: inset 1px 2px 10px 5px rgba(14, 67, 102, 0.1);
    animation-name: btnon;
    animation-duration: 1s;
    transition:0.5s ;
    animation-fill-mode: forwards;
}
@keyframes btnon {
    0%{
         transform: translateY(80px); 
    }
    20%{
        transform: translateY(90px); 
        background-color:  gray;
    }
    70%{
        transform: translateY(0px); 
    }
    100%{
        transform: translateY(10px);
        background-color:  #47a0f396;
    }
}

.nofind{
    height: 650px;
    width: 550px;
    text-align: center;
    font-size: 30px;
    color: gray;
    line-height: 650px;
}
.tc-card-details{
    height: 750px;
    width: 550px;
    background-color: white;
    margin: 0 auto;
    border-radius: 30px;
    box-shadow: 1px 2px 15px 10px rgba(0,0,0,0.1);
}
.detail{
    height: 400px;
    width: 300px;
    margin: 0 auto;
    margin-top: 100px;
    text-align: center;
}
.detail-font{
    margin-top: 30px;
}
</style>