import opening from './homeOpening'
import audience from './homeAudience'
import faq from './homeFaq'
import simulator from './homeSimulator'
import controls from './regionalControls'
import browse from './regionalBrowse'

export const homeSections=Object.fromEntries(Object.keys(opening).map(code=>{
 const dict={...opening[code],...audience[code],...faq[code],...simulator[code],...controls[code],...browse[code]}
 if (simulator[code]) {
  dict['vendors.findTitle']=dict['vendors.title']
  dict['scene.s1']=dict['land.how1t']
  dict['scene.s2']=dict['land.how2t']
  dict['scene.s3']=dict['land.how3t']
  dict['scene.s4']=dict['land.how4t']
  dict['scene.aria']=dict['sim.sub']
 }
 return [code,dict]
}))
