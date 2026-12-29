(() => {
 const categories={
  "snacks": {
    "name": "休闲食品",
    "items": [
      ["madajie-bafang", "马大姐八方聚福"],
      [
        "madajie-suxin",
        "马大姐酥心糖"
      ],
      [
        "meng-whole-fruit",
        "萌小亲果冻"
      ],
      [
        "madajie-gummies",
        "马大姐软糖系列"
      ],
      [
        "truelove-pop",
        "冰雪奇缘吸吸果冻"
      ],
      [
        "maidehao-balls",
        "麦德好黄油脆脆球"
      ],
      [
        "maidehao",
        "麦德好黄油脆"
      ],
      [
        "cosia-frozen",
        "冰雪奇缘棒棒冰"
      ],
      [
        "mengxiaoqin",
        "萌小亲杯装吸吸果冻"
      ],
      [
        "fresh-q",
        "鲜Q果冻爽"
      ]
    ]
  },
  "pet": {
    "name": "宠物食品",
    "items": [
      [
        "brooca-steam",
        "布噜卡蒸益鲜猫饭"
      ],
      [
        "brooca-dog",
        "布噜卡全价全阶犬粮"
      ],
      [
        "brooca-portrait",
        "布噜卡鲜肉猫粮"
      ],
      [
        "brooca-cat",
        "布噜卡全价全期猫粮"
      ],
      [
        "brooca",
        "布噜卡主食猫餐包"
      ]
    ]
  },
  "brand": {
    "name": "品牌与空间",
    "items": [
      [
        "bloomax",
        "颜与妍"
      ],
      [
        "caigongguan",
        "菜公馆"
      ],
      [
        "mengxiaoqin-showroom",
        "萌小亲品牌展厅"
      ]
    ]
  }
}
 const requested=new URLSearchParams(location.search).get('category')
 const key=['candy','jelly'].includes(requested)?'snacks':requested
 const group=categories[key]
 if(!group||!Object.prototype.hasOwnProperty.call(categories,key))return
 const id=location.pathname.split('/').filter(Boolean).filter(i=>i!=='index.html').pop()
 const current=group.items.findIndex(item=>item[0]===id)
 if(current<0)return
 const prev='../?category='+key
 document.querySelectorAll('a[href="../"]').forEach(a=>{
  a.href=prev
  a.setAttribute('aria-label','返回'+group.name)
  for(const n of a.childNodes){
   if(n.nodeType===Node.TEXT_NODE)n.textContent=n.textContent.replace('全部案例',group.name)
  }
 })
 const next=document.querySelector('[data-next-case]')
 if(!next)return
 if(group.items.length===1){
  next.href='../'
  next.textContent='全部案例 →'
  return
 }
 const [path,name]=group.items[(current+1)%group.items.length]
 next.href='../'+path+'/?category='+key
 next.setAttribute('aria-label','下一组，'+name)
 const label=next.querySelector('span')
 if(label&&label.textContent==='同品牌作品')label.textContent='下一组'
 const text=[...next.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim())
 if(text)text.textContent=name+(text.textContent.includes('↗')?' ↗':text.textContent.includes('→')?' →':' ')
})()
