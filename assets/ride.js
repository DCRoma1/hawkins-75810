// The road, bicycle and scenery are drawn locally. Distances on the road are in
// seconds of travel, so a dropped frame never skips a row of lights.
;(()=>{
  const W=720, mid=W/2, pi=Math.PI, tau=2*pi
  const {sin,cos,pow,abs}=Math
  const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
  const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function bitmap(w,h,draw) {
    const art=document.createElement('canvas')
    art.width=w;art.height=Math.ceil(h)
    const g=art.getContext('2d')
    draw(g,w,art.height)
    return art
  }
  function stops(gradient,colors) {
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
    return gradient
  }
  function vertical(g,y,h,...colors) {
    return stops(g.createLinearGradient(0,y,0,y+h),colors)
  }
  function path(g,pts) {
    g.beginPath()
    g.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  }
  function poly(g,color,...pts) {
    path(g,pts);g.fillStyle=color;g.fill()
  }
  function line(g,color,size,...pts) {
    path(g,pts);g.strokeStyle=color;g.lineWidth=size;g.stroke()
  }
  function oval(g,x,y,w,h,color) {
    g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=color;g.fill()
  }
  function glow(g,x,y,w,h,...colors) {
    g.save();g.translate(x,y);g.scale(w,h)
    g.fillStyle=stops(g.createRadialGradient(0,0,0,0,0,1),colors)
    g.fillRect(-1,-1,2,2);g.restore()
  }
  // Seeded value noise makes wispy clouds once, outside the animation loop.
  function cloudField() {
    const r=random(253), field=Float32Array.from({length:4096},r)
    const f=(x,y)=>field[(x&63)+64*(y&63)]
    const smooth=t=>t*t*(3-2*t)
    return (x,y)=>{
      const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
      return (f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v
    }
  }
  function sunset(h) {
    const noise=cloudField(),r=random(673)
    return bitmap(W+60,h,(g,w,height)=>{
      g.fillStyle=vertical(g,0,height,'#0b152c','#35203b','#9f253e','#ef503b','#ffa263')
      g.fillRect(0,0,w,height)
      const x=w*.535,y=height*.639,radius=Math.min(72,height*.193)
      glow(g,x,y,350,236,'#fff6bd','#ff722c9c','#ff412100')
      oval(g,x,y,radius,radius,vertical(g,y-radius,2*radius,'#fff2ca','#ffd292','#ff8757'))
      const clouds=g.createImageData(w,height)
      for(let v=0;v<height;v++){
        const t=v/height
        for(let u=0;u<w;u++){
          const i=4*(v*w+u),a=u/185,b=v/36+4
          const n=noise(a,b*.66)*.49+noise(a*2.5,b*1.7)*.26+noise(a*6,b*4)*.14+
            noise(a*15,b*9)*.07+noise(a*42,b*20)*.04
          const edge=n-.48+.09*cos(t*5)-.06*t
          const red=limit(.25+1.15*t-2*edge)
          const rim=limit(1-abs(edge)*32)*t
          clouds.data[i]=18+red*172+rim*92
          clouds.data[i+1]=12+red*32+rim*54
          clouds.data[i+2]=31+red*13+rim*17
          clouds.data[i+3]=limit(.28+edge*8)*205
        }
      }
      g.drawImage(bitmap(w,height,b=>b.putImageData(clouds,0,0)),0,0)
      for(let j=0;j<145;j++){
        const yy=r()*height*.55
        oval(g,r()*w,yy,.48+r()*.86,.76,'rgba(255,232,202,'+(.72-yy/height)+')')
      }
      for(let j=0;j<64;j++){
        const yy=height*(.43+r()*.5),xx=r()*w
        oval(g,xx,yy,10+r()*80,.45+r()*1.1,r()<.35?'#ffc39342':'#8732462c')
      }
      for(let i=0;i<6;i++){
        const a=x-86-r()*76,b=y-25-r()*36,s=r()*3+2
        line(g,'#28192de6',1.4,a-s,b-2,a,b,a+s,b-2)
      }
    })
  }
  function skyline(g,w,h) {
    const r=random(834)
    for(let j=0;j<3;j++){
      const color=['#843541','#58253a','#2e1f32'][j]
      g.fillStyle=color
      for(let x=0;x<w;x+=2){
        const y=72+j*16+sin(x*.019+j*3)*4+sin(x*.036)*3-r()*(6+j)
        g.fillRect(x,y,3,h-y)
        if(r()<.42)oval(g,x,y,2+r()*4,3+r()*4,color)
      }
      if(j===1){
        // A small riveted water tower and the last lights on the edge of town.
        const x=w*.467
        for(let a=-1;a<=1;a+=2)line(g,color,2,x+12*a,98,x+9*a,54)
        line(g,color,1,x-10,57,x+10,76,x-11,92,x+10,92,x-10,76,x+10,58)
        poly(g,color,x-16,40,x,32,x+16,40,x+14,56,x,64,x-14,56)
        line(g,'#371e2d',1,x,34,x,26)
        oval(g,x,26,1.7,1.7,'#ffbf84')
        line(g,'#bb574b',1,x+15,41,x+13,56)
      }
    }
    for(let i=0;i<14;i++){
      const x=230+r()*(w-460),y=93+r()*10
      oval(g,x,y,1.2,1.2,'#ffc78c')
    }
  }
  function pine(seed) {
    const r=random(seed)
    return bitmap(252,530,(g,w,h)=>{
      const ink=seed%2?'#0a101d':'#120f1c'
      poly(g,ink,116,h,125,8,130,2,138,h)
      line(g,'#ad594431',1.8,138,h,130,86)
      for(let i=0;i<62;i++) {
        const t=i/62,y=12+t*392,x=126+sin(i*.14)*3
        for(let sign of [-1,1]){
          const len=sign*(5+pow(t,.77)*(43+73*r()))*(.86+.14*sin(i*.26))
          const dy=8+abs(len)*(.14+r()*.36)
          line(g,ink,1.8+t*2,x,y,x+len*.55,y+dy*.78,x+len,y+dy*.89)
          for(let a=0;a<13;a++){
            const p=a/13,xx=x+len*p,yy=y+dy*(1.5*p-.58*p*p)
            const s=3+abs(len)*(1.5-p)*r()*.36
            poly(g,ink,xx-sign*4,yy,xx+sign*(s*.44+3),yy-s*.34,xx+sign*s,yy+s,xx,yy+4)
          }
        }
      }
      for(let i=0;i<30;i++){
        const y=220+r()*217,d=(r()-.5)*134
        line(g,ink,1.5,125,y,125+d,y-12,125+d*1.37,y-19-r()*14)
      }
    })
  }
  function brush(g,w,h) {
    const r=random(123)
    for(let i=0;i<210;i++){
      const x=r()*w,y=h-r()*54
      const f=pow(sin(pi*x/w),.6)
      const dx=(r()-.5)*48,dy=(h-y+18)*f
      poly(g,r()>.4?'#080d14':'#171422',x-3,h,x+dx,h-dy,x+4,h)
      if(r()<.28)line(g,'#85433b',.84,x+dx,h-dy,x+dx*.6,h-dy*.62)
    }
  }
  function mist(g,w,h) {
    const field=cloudField(),data=g.createImageData(w,h)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4
      const noise=field(x/132,y/22)*.58+field(x/71,y/9)*.3+field(x/24,y/4)*.12
      const edge=1-Math.abs(y/h*2-1+.16*sin(x*.021)+.31*(noise-.5))
      const center=Math.max(0,1-Math.abs(x/w-.5)*2)
      data.data[i]=254
      data.data[i+1]=138
      data.data[i+2]=116
      data.data[i+3]=limit(edge)**2*(130*center+50)*noise
    }
    g.putImageData(data,0,0)
  }

  function handlebars(g,w) {
    const steel=vertical(g,50,110,'#070e18','#885e54','#111b29','#394659','#050911')
    g.lineJoin=g.lineCap='round'
    g.translate(w/2,0)
    for(const side of [-1,1]){
      g.save();g.scale(side,1)
      // Curved cable runs, clamp, brake lever and the knurled grips.
      for(let i=0;i<2;i++){
        g.beginPath();g.moveTo(134,76+i*9)
        g.bezierCurveTo(192,218-i*42,24,126,9,214)
        g.strokeStyle='#070a0f';g.lineWidth=5;g.stroke()
      }
      const bar=new Path2D('M-3 133 L47 133 Q67 133 83 112 L108 77 Q117 66 135 68 L220 73')
      for(const [weight,ink,y] of [[24,'#03060a',1],[20,steel,0],[5,'#7a8693',-6],[1.8,'#ffe1b7',-8],[3,'#111824',5]]) {
        g.save();g.translate(0,y);g.strokeStyle=ink;g.lineWidth=weight;g.stroke(bar);g.restore()
      }
      line(g,'#080c12',8,128,66,129,46,150,39,204,42)
      line(g,'#8292a0',1.5,128,43,150,36,205,39)
      g.translate(133,68);g.rotate(.062)
      g.fillStyle=vertical(g,-15,30,'#7b8796','#1e2939','#040913')
      g.fillRect(-9,-14,18,28)
      g.fillStyle=vertical(g,-17,34,'#413130','#181a27','#03060a','#172435')
      g.fillRect(12,-17,94,34)
      for(let x=13;x<107;x+=4)line(g,'#02060aaf',1.8,x,-15,x+2,16)
      line(g,'#090b0f',5,12,-19,12,19)
      line(g,'#ffb48499',1,15,-17,104,-17)
      if(side===1){
        line(g,'#070910',7,-16,1,-16,-22)
        oval(g,-16,-19,18,14,vertical(g,-33,28,'#f7c795','#525560','#111723','#03060b'))
        oval(g,-15,-17,16,8,'#141e2a')
        line(g,'#a09984',3,-4,-19,4,-10)
      }
      g.restore()
    }
    line(g,'#040710',35,0,138,0,260)
    line(g,'#2f3e52',15,0,150,0,260)
    line(g,'#111621',9,0,150,0,260)
    // Headlamp and stem plate.
    g.fillStyle=vertical(g,81,55,'#7891a7','#1b2634','#050911','#080d15')
    g.fillRect(-34,83,68,50)
    oval(g,0,83,34,11,vertical(g,71,23,'#fff8d8','#9a9f9f','#213047'))
    oval(g,0,125,36,14,vertical(g,109,27,'#496078','#101726','#040813'))
    oval(g,0,124,25,8,'#080e19')
    g.fillStyle=vertical(g,131,25,'#45556c','#060912')
    g.fillRect(-24,130,48,27)
    for(let i of [-14,14])oval(g,i,138,3.8,3.8,'#9f9f9c')
    glow(g,0,74,73,32,'#fff7c9cc','#ffc57250','#ffc57200')
    line(g,'#ffffde',3,-24,74,0,71,24,74)
  }
  function sparkle(g,w,h) {
    g.translate(w/2,h/2)
    glow(g,0,0,108,108,'#fff9b9','#ffbe57b3','#ff6c182b','#ff5c1000')
    glow(g,0,0,117,4,'#fff8ce','#fffcb146','#ff8e2000')
    glow(g,0,0,6,80,'#fff6b9','#ffcd6544','#ff8e2000')
    g.strokeStyle='#ffdd87';g.lineWidth=3;g.beginPath();g.arc(0,0,37,0,tau);g.stroke()
    oval(g,0,0,22,22,'#ffffe7')
  }
  function crack(g,w,h) {
    const r=random(40)
    g.translate(w/2,h-23)
    glow(g,0,-35,109,98,'#fa1830b3','#a81b3559','#52040b00')
    oval(g,0,0,87,13,'#08030d')
    for(let i=-3;i<4;i++) {
      const x=i*18,dx=x*.43,y=-37-r()*32-58*(1-abs(i)/3)
      poly(g,'#090719',x-25,0,x+dx,y,x+21,2)
      line(g,'#ff5d57',4,x-21,0,x+dx,y,x+10,-32)
      line(g,'#a61429',3,x,0,x+dx*.92,y*.72)
    }
    line(g,'#ff3741',4,-84,-5,-33,1,-2,-10,35,-2,86,-3)
  }

  const lanes=[0,1,2,1,0,2,1,0,1,2]
  const hazards=[2,0,1,2,1,0,2,1,0,1]
  const arrival=[2.2,3.88,5.48,7.02,8.55,10.03,11.48,12.89,14.26,15.6]
  const goal=6
  function landscape(canvas) {
    const g=canvas.getContext('2d',{alpha:false})
    const trees=[pine(405),pine(768),pine(121)]
    const grasses=bitmap(256,82,brush)
    const town=bitmap(880,120,skyline)
    const fog=bitmap(882,138,mist)
    const bike=bitmap(510,255,handlebars)
    const light=bitmap(240,240,sparkle)
    const hazard=bitmap(220,170,crack)
    const dust=random(191)
    const flecks=Array.from({length:88},()=>[dust(),dust(),dust()])
    const grain=bitmap(220,220,(b,w,h)=>{
      for(let i=0;i<4200;i++){
        b.fillStyle=i%2?'#ffedd711':'#0000001c'
        b.fillRect(dust()*w,dust()*h,1.45,.85)
      }
    })
    const grainFill=g.createPattern(grain,'repeat')
    let H,horizon,near,sky,vignette,roadPaint,ground
    function fit() {
      const rect=canvas.getBoundingClientRect()
      if(!rect.width||!rect.height)return
      const height=Math.round(limit(W*rect.height/rect.width,440,1100))
      if(H===height)return
      H=height
      canvas.width=W;canvas.height=H
      horizon=Math.round(H*.406)
      near=H*.318
      sky=sunset(horizon)
      ground=vertical(g,horizon,H-horizon,'#482137','#101320','#090d14','#070b14')
      roadPaint=vertical(g,horizon,H-horizon,'#a05450','#39303e','#242838','#111625','#101722')
      vignette=stops(g.createRadialGradient(mid,H*.43,96,mid,H*.44,Math.hypot(mid,H*.53)),['#01050b00','#03061212','#01050b7d'])
    }

    // The bicycle and the road share the same projected lane centres at z = 1.
    // Objects behind that plane are already past the headlamp.
    return (time,steer,lean,reduced,pulse,preview)=>{
      fit()
      if(!H)return
      const t=reduced?0:time,bend=sin(t*.81+.25)*64+sin(t*1.54)*17
      const cam=reduced?0:steer*32
      const center=z=>mid+bend*pow(1-Math.min(z,1),2)-cam*z
      const y=z=>horizon+near*z
      const depth=d=>1/(1+d*1.15)
      const laneX=(z,k)=>center(z)+208*k*z
      const bx=laneX(1,steer),by=H*.907
      const pitch=Math.min(1,H/742)
      g.globalAlpha=1
      g.drawImage(sky,-30+bend*.048-cam*.03,0)
      g.drawImage(town,-80+bend*.24-cam*.18,horizon-110)
      g.fillStyle=ground;g.fillRect(0,horizon,W,H-horizon)
      function ribbon(a,b,l,r,c){
        const x1=center(a),x2=center(b)
        poly(g,c,x1+l*a,y(a),x1+r*a,y(a),x2+r*b,y(b),x2+l*b,y(b))
      }
      // Join both sides in a single path to avoid seams at fractional pixels.
      function strip(l,r,c) {
        const pts=[]
        for(let i=0;i<=24;i++){
          const z=i/12
          pts.push(center(z)+l*z,y(z))
        }
        for(let i=24;i>=0;i--){
          const z=i/12
          pts.push(center(z)+r*z,y(z))
        }
        path(g,pts);g.fillStyle=c;g.fill()
      }
      strip(-388,388,'#44333a')
      strip(-355,355,roadPaint)
      for(const side of [-1,1]) {
        strip(368*side,378*side,'#261e28')
        strip(332*side,341*side,'#e0c3ab83')
        strip(314*side,317*side,'#a58077ab')
      }
      for(let i=0;i<25;i++) {
        const d=i*.37-(t%.37),a=depth(d),b=depth(d+.19)
        for(const side of [-1,1]){
          const x=104*side
          ribbon(a,b,x-2.5,x+2.5,'#eab17eb8')
          ribbon(a,b,side*365,side*379,'#d3a18b4d')
        }
      }
      // Pools of reflected sunset and narrow, broken streaks on the asphalt.
      glow(g,center(.22),y(.22),90,H*.105,'#ff8d4b75','#ff804427','#ff663300')
      for(const [a,b,c] of flecks){
        const z=depth((b*3.8-t%3.8+3.8)%3.8-.36)
        const x=center(z)+(a-.5)*757*z
        line(g,c>.55?'#ffd7ad26':'#02041142',1.4*z,x,y(z),x+(a-.5)*12*z,y(z)+z*z*6)
      }
      // Rows of trees at different offsets and scales give the verge depth.
      for(let row=1;row>=0;row--){
        const step=row ? .37 : .52
        for(let i=19;i>=0;i--){
          const d=i*step-t%step,n=i+Math.floor(t/step)
          for(const side of [-1,1]){
            const sample=flecks[(n+row*13+(side+1)*8)%88]
            const z=depth(d+sample[0]*.25)
            const x=center(z)+side*(row?710:484+sample[1]*85)*z
            const ht=(row ? .93 : 1.04)*(.76+sample[2]*.63)*H*z
            const w=ht*(row ? .68 : .55)
            if(x<-.52*w||x>W+.52*w)continue
            g.globalAlpha=limit((z-.06)*4.6,.16,1)*(row ? .8 : 1)
            g.drawImage(trees[(n+side+1)%3],x-w*.5,y(z)-ht,w,ht)
          }
        }
      }
      g.globalAlpha=1
      g.drawImage(fog,-83+sin(t*.45)*50,horizon-H*.125,882,H*.204)
      const poles=[]
      for(let i=8;i>=0;i--) {
        const d=i*1.82-t%1.82
        const z=depth(Math.max(-.5,d)),x=center(z)+422*z,bottom=y(z),top=bottom-H*.928*z
        const last=poles.at(-1)
        if(last){
          for(const u of [-64,0,64]){
            const x1=last.x+u*last.z,x2=x+u*z
            g.beginPath();g.moveTo(x1,last.top)
            g.quadraticCurveTo((x1+x2)/2,(last.top+top)/2+H*.139*z,x2,top)
            g.lineWidth=Math.max(.85,z*2);g.strokeStyle='#0a0c17e8';g.stroke()
          }
        }
        poles.push({x,z,top})
        g.globalAlpha=limit(z*5,.3,1)
        line(g,'#080c14',17*z,x,bottom,x,top-18*z)
        line(g,'#ab574b',1.9*z,x-7*z,bottom,x-7*z,top-18*z)
        line(g,'#080b14',11*z,x-77*z,top+14*z,x+77*z,top+14*z)
        line(g,'#0a0d16',4*z,x-55*z,top+15*z,x,top+67*z,x+55*z,top+15*z)
        for(const u of [-64,0,64])line(g,'#15121b',10*z,x+u*z,top+13*z,x+u*z,top-3*z)
      }
      g.globalAlpha=1
      for(let i=16;i>=0;i--){
        const d=i*.33-t%.33,z=depth(d)
        for(const side of [-1,1]){
          const x=center(z)+side*515*z
          g.drawImage(grasses,x-132*z,y(z)-71*z,264*z,86*z)
          if((i+Math.floor(t/.33))%3===0) {
            const xx=center(z)+side*367*z
            line(g,'#191521',9*z,xx,y(z),xx,y(z)-67*z)
            line(g,'#d7b69e',8*z,xx,y(z)-47*z,xx,y(z)-67*z)
            oval(g,xx,y(z)-59*z,4*z,5*z,'#ff7253')
          }
        }
      }
      // Fireflies and low mist move independently of the shoulder.
      for(let i=0;i<26;i++){
        const [a,b,c]=flecks[i]
        const x=a*W-cam*c*1.6+sin(t+c*9)*4
        const yy=H*(.19+b*.38)+sin(c*42+t*1.7)*6
        oval(g,x,yy,.9+c*1.5,.9+c*1.5,'#ffbf72ae')
      }
      g.fillStyle=grainFill;g.fillRect(0,0,W,H)
      const beamX=laneX(.72,steer)
      glow(g,beamX,y(.93),169,H*.225,'#ffebaa5c','#fff6cf28','#ffe7a800')
      const beam=vertical(g,y(.57),H*.3,'#fff0c200','#ffeebd08','#ffe9ad10')
      for(let i=0;i<7;i++){
        const w=93+i*17
        poly(g,beam,beamX-w,y(.57),beamX+w,y(.57),bx+18,by,bx-18,by)
      }

      // Overtaking objects draw back to front. Red shards always occupy a
      // different lane from the light and never swap once they are visible.
      let nearest=null
      for(let i=arrival.length-1;i>=0;i--){
        const d=arrival[i]-(preview?1.98:time)
        if(d>3.2||d<=0)continue
        const z=depth(d),x=laneX(z,lanes[i]-1),xx=laneX(z,hazards[i]-1)
        const groundLine=y(z),yy=groundLine-(64+sin(t*5+i)*5)*z*pitch
        g.globalAlpha=limit((3.2-d)*1.6)
        glow(g,x,groundLine,65*z,14*z,'#ffcf8699','#ff925700')
        glow(g,xx,groundLine,95*z,29*z,'#ff312aab','#ff363300')
        const s=1.18*z*pitch
        nearest={x:x/W,y:yy/H,lane:lanes[i]}
        g.drawImage(light,x-120*s,yy-120*s,240*s,240*s)
        g.drawImage(hazard,xx-110*z,groundLine-147*z*pitch,220*z,170*z*pitch)
      }
      g.globalAlpha=1
      if(!reduced&&pulse&&time-pulse.t<.52) {
        const u=(time-pulse.t)/.52
        g.globalAlpha=1-u
        if(pulse.good) {
          for(let k=0;k<14;k++) {
            const a=k*2.4,dist=18+(79+3*k)*u
            const x=bx+cos(a)*dist,py=y(1)-57+sin(a)*dist-40*u
            line(g,'#fff4aa',3,x,py,x+cos(a)*12,py+sin(a)*12)
          }
        } else {
          g.fillStyle=vertical(g,H*.6,H*.4,'#ff402000','#ff493f50')
          g.fillRect(0,H*.6,W,H*.4)
        }
        g.globalAlpha=1
      }
      g.save()
      g.translate(bx,by+sin(t*10)*2.4)
      if(!reduced)g.rotate(lean*.085+sin(t*5)*.008)
      g.scale(.94,pitch)
      g.drawImage(bike,-255,-118)
      g.restore()
      g.fillStyle=vignette;g.fillRect(0,0,W,H)
      return nearest
    }
  }

  window.renderRide=(host,id,win)=>{
    const root=document.createElement('div')
    root.className='ride'
    root.innerHTML=`
      <div class="ride-stats">
        <div class="ride-score"><i></i><b></b><span></span></div>
        <span class="ride-stage"></span>
      </div>
      <div class="ride-scene">
        <canvas tabindex="0" role="group" aria-label="Лесная дорога. Выбери полосу пальцем или стрелками клавиатуры"></canvas>
        <div class="ride-progress"><i></i></div>
      </div>
      <div class="ride-hint" role="status" aria-atomic="true"></div>
      <div class="ride-options">
        <button type="button" class="ride-main">Начать заезд</button>
        <button type="button" class="ride-retry" hidden>Заново</button>
      </div>
      <div class="ride-controls" hidden>
        <div class="ride-lanes" role="group" aria-label="Полоса">
          <button type="button" data-lane="0" aria-label="Левая полоса"><svg viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
          <button type="button" data-lane="1" aria-label="Средняя полоса"><svg viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
          <button type="button" data-lane="2" aria-label="Правая полоса"><svg viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
        </div>
        <button type="button" class="ride-pause" aria-label="Пауза"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button>
      </div>`
    host.replaceChildren(root)
    const find=sel=>root.querySelector(sel)
    const scene=find('canvas'),main=find('.ride-main'),retry=find('.ride-retry')
    const hint=find('.ride-hint'),track=find('.ride-progress i')
    const score=find('.ride-score b'),stage=find('.ride-stage')
    const buttons=[...root.querySelectorAll('[data-lane]')]
    const preference=matchMedia('(prefers-reduced-motion: reduce)')
    const paint=landscape(scene)
    const remove=[]
    const on=(target,event,fn)=>{
      target.addEventListener(event,fn)
      remove.push(()=>target.removeEventListener(event,fn))
    }
    const tones=n=>{try{window.softCue?.(n)?.catch?.(()=>{})}catch{}}
    let state,disposed=false,awarded=false,frame,last,time=0,lane=1,bike=0,passed=0,lights=0,feedback,finger,nearest
    const names=['слева','по центру','справа']
    const dots=find('.ride-score span')
    for(let i=0;i<goal;i++)dots.append(document.createElement('i'))
    function status() {
      score.textContent='Огни '+lights+' из '+goal
      stage.textContent=passed===arrival.length?'Финиш':'Участок '+(passed+1)+' из '+arrival.length
      score.setAttribute('aria-label','Собрано огней '+lights+', нужно '+goal)
      stage.setAttribute('aria-label','Пройдено участков '+passed+' из '+arrival.length)
      ;[...dots.children].forEach((b,i)=>b.classList.toggle('lit',i<lights))
      root.dataset.passed=passed
      root.dataset.lights=lights
    }
    function draw() {
      if(disposed)return
      const preview=state==='ready'
      const reduced=preference.matches
      nearest=paint(time,bike,limit(lane-1-bike,-1,1),reduced,feedback,preview)
      track.style.transform='scaleX('+(time/arrival.at(-1))+')'
    }
    function phase(next,guide) {
      state=next
      root.dataset.state=state
      hint.textContent=guide
      const run=state==='running'
      root.querySelector('.ride-controls').hidden=!run
      root.querySelector('.ride-options').hidden=run||state==='won'
      retry.hidden=state!=='paused'
      main.textContent=state==='paused'?'Продолжить':state==='lost'?'Ещё раз':'Начать заезд'
      scene.tabIndex=run?0:-1
      if(!run){
        cancelAnimationFrame(frame)
        finger=null
      }
      status()
    }
    function pause() {
      if(state!=='running')return
      phase('paused','На паузе. Следующий огонь '+names[lanes[passed]]+'.')
    }
    function choose(n) {
      lane=limit(n,0,2)
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===lane)))
      root.dataset.current=lane
    }
    function nextLight(prefix='') {
      hint.textContent=prefix+'Огонёк '+names[lanes[passed]]+'.'
    }
    function crossed() {
      let message=''
      if(lane===lanes[passed]){
        lights++
        feedback={good:true,t:time}
        message='Есть! '
        tones(lights%4)
      }else if(lane===hazards[passed]){
        feedback={good:false,t:time}
        message=lights?'Шипы забрали огонь. ':'Шипы! '
        lights=Math.max(0,lights-1)
        tones(5)
      }else{
        message='Мимо. '
      }
      passed++
      status()
      if(passed<arrival.length){nextLight(message);return}
      feedback=null
      if(lights>=goal){
        phase('won',lights===arrival.length?'Все десять огней доставлены в Хоукинс!':'Ты доставил огни в Хоукинс!')
        if(!awarded&&!disposed){awarded=true;win()}
      }else {
        phase('lost','До финиша доехали! Для победы нужно сохранить 6 огней.')
      }
    }
    function tick(now) {
      if(disposed||state!=='running')return
      const gap=last===null?0:(now-last)/1000
      last=now
      if(document.hidden||gap>1.2){pause();return}
      const dt=limit(gap,0,.08)
      time=Math.min(time+dt,arrival.at(-1))
      const target=lane-1
      bike=preference.matches?target:bike+(target-bike)*(1-Math.exp(-dt*14))
      if(time>=arrival[passed])crossed()
      draw()
      if(state==='running'&&!disposed)frame=requestAnimationFrame(tick)
    }
    function start(resume) {
      if(state==='running'||disposed)return
      if(!resume){
        time=lights=passed=bike=0
        feedback=null
        choose(1)
      }
      phase('running','')
      nextLight()
      tones(0)
      last=null
      draw()
      frame=requestAnimationFrame(tick)
    }
    on(main,'click',()=>start(state==='paused'))
    on(retry,'click',()=>start(false))
    on(find('.ride-pause'),'click',pause)
    buttons.forEach((b,i)=>on(b,'click',()=>choose(i)))
    function pointer(e){
      const r=scene.getBoundingClientRect()
      return (e.clientX-r.left)/r.width
    }
    const index=x=>limit(Math.floor(x*3),0,2)
    on(scene,'pointerdown',e=>{
      if(state!=='running'||!e.isPrimary||e.button!==0)return
      scene.setPointerCapture(e.pointerId)
      finger={x:pointer(e),id:e.pointerId}
      const rect=scene.getBoundingClientRect()
      const onLight=nearest&&Math.hypot((finger.x-nearest.x)*rect.width,e.clientY-rect.top-nearest.y*rect.height)<24
      choose(onLight?nearest.lane:index(finger.x))
    })
    on(scene,'pointermove',e=>{
      if(!finger||finger.id!==e.pointerId||state!=='running')return
      const x=pointer(e)
      const dx=x-finger.x
      if(abs(dx)<.025)return
      const k=index(x),a=index(finger.x)
      choose(k===a&&abs(dx)>.13?a+Math.sign(dx):k)
    })
    const release=e=>{if(finger?.id===e.pointerId)finger=null}
    on(scene,'lostpointercapture',release)
    on(scene,'pointercancel',release)
    on(scene,'pointerup',release)
    on(document,'keydown',e=>{
      if(state!=='running'||e.altKey||e.ctrlKey||e.metaKey)return
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(lane+(e.key==='ArrowLeft'?-1:1))
      else if(/^[123]$/.test(e.key))choose(+e.key-1)
      else if(e.key==='ArrowUp')choose(1)
      else if(e.code==='KeyP'||(e.code==='Space'&&e.target.tagName!=='BUTTON'))pause()
      else return
      e.preventDefault()
    })
    on(document,'visibilitychange',()=>{if(document.hidden)pause()})
    on(window,'pagehide',pause)
    on(window,'blur',pause)
    const observer=new ResizeObserver(()=>{if(state!=='running')draw()})
    observer.observe(scene)
    phase('ready','Довези 6 огней до финиша. Меняй полосу касанием или свайпом. Шипы отнимают огонь.')
    draw()
    return ()=>{
      disposed=true
      cancelAnimationFrame(frame)
      observer.disconnect()
      remove.forEach(fn=>fn())
      root.remove()
      scene.width=scene.height=1
    }
  }
})()
