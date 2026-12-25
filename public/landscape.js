const canvas = document.querySelector('canvas')
canvas.width = 1200
canvas.height = 1300
const ctx = canvas.getContext('2d')
let seed = 92
function random() {
  seed = seed * 16807 % 2147483647
  return seed / 2147483647
}
const sky = ctx.createLinearGradient(0,0,0,890)
sky.addColorStop(0,'#08281f')
sky.addColorStop(.52,'#357260')
sky.addColorStop(1,'#dfebad')
ctx.fillStyle = sky
ctx.fillRect(0,0,1200,1300)
for(let i=0;i<470;i++){
  ctx.fillStyle = 'rgba(250,255,226,' + random() + ')'
  ctx.fillRect(random()*1200,random()*700,2,2)
}
ctx.shadowColor = '#ffef9c'
ctx.shadowBlur = 90
ctx.fillStyle = '#fff5c2'
ctx.beginPath()
ctx.arc(836,582,137,0,Math.PI*2)
ctx.fill()
ctx.shadowBlur = 0
function pine(x,y,h){
  ctx.fillRect(x-h*.009,y-h,h*.018,h)
  for(let i=1;i<=36;i++){
    const top=y-h+i*h/41
    const width=h*(.015+i/220)*(.45+random()*.55)
    ctx.beginPath()
    ctx.moveTo(x,top-h*.08)
    ctx.lineTo(x+width,top+h*random()*.1)
    ctx.lineTo(x,top)
    ctx.lineTo(x-width,top+h*random()*.1)
    ctx.fill()
  }
}
const layers=['#88ab81','#62957b','#427866','#285f53','#17473d','#0b352c','#05241e']
layers.forEach((color,i)=>{
  ctx.fillStyle=color
  let drift=0
  for(let x=0;x<1200;x++){
    drift=drift*.981+random()*5-2.5
    const y=720+i*94+Math.sin(x/228+i*2)*106+Math.sin(x/65+i)*19+drift
    ctx.fillRect(x,y,1,1300)
    if(i>1 && random()<.45) pine(x,y+10,12+random()*i*i*4)
  }
})
for(let i=0;i<24;i++) pine(random()*300,1340,300+random()*440)
const pixels=ctx.getImageData(0,0,1200,1300)
for(let i=0;i<pixels.data.length;i+=4){
  const grain=random()*15-7
  for(let k=0;k<3;k++) pixels.data[i+k]+=grain
}
ctx.putImageData(pixels,0,0)
document.querySelector('.banner').style.backgroundImage='linear-gradient(90deg,#06241fee,#06241f55),url('+canvas.toDataURL('image/jpeg',.92)+')'
