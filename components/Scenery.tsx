import { useEffect, useRef } from 'react';

type Scene = 'cave' | 'arcade' | 'workshop' | 'lounge';
const palette = ['#28151d','#422632','#33264f','#2c2b6e','#45378b','#a25b73','#dc7f9f','#e791a2','#dcb1f8','#dcc7ff'];
export default function Scenery({ scene }: { scene: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, active = true, last = 0;
    const W = 320, H = 160;
    function draw(t: number) {
      if (!ctx) return;
      const box = (x:number,y:number,w:number,h:number,c:string) => { ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),w,h); };
      const poly = (points:number[][],c:string) => { ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill(); };
      const glow = (x:number,y:number,r:number,c:string) => {const g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);};
      const noise=(n:number)=>((Math.sin(n*78.233+11)*43758.5453)%1+1)%1;
      const pixelText = (label:string,x:number,y:number,c:string) => {
        const glyphs:Record<string,string[]> = {
          A:['010','101','111','101','101'], R:['110','101','110','101','101'],
          C:['011','100','100','100','011'], D:['110','101','101','101','110'],
          E:['111','100','110','100','111']
        };
        label.split('').forEach((letter,j)=>glyphs[letter]?.forEach((row,k)=>row.split('').forEach((p,i)=>{if(p==='1')box(x+j*4+i,y+k,1,1,c);})));
      };
      box(0,0,W,H,palette[0]);
      if (scene === 'cave') {
        box(0,0,W,H,palette[2]); glow(160,80,140,'#7658a59a');
        for(let layer=0;layer<3;layer++){
          const top:number[][]=[[0,0],[320,0]]; const bottom:number[][]=[[0,H],[320,H]];
          for(let x=320;x>=0;x-=8){top.push([x,Math.floor((10+noise(x+layer*51)*22+layer*5)/4)*4]);bottom.push([x,Math.floor((135-noise(x+layer*41)*18-layer*3)/4)*4]);}
          poly(top,[palette[4],palette[2],palette[1]][layer]);poly(bottom,[palette[4],palette[2],palette[0]][layer]);
        }
        // Broken rock strata and faint crystal veins, worked into the roof and floor.
        for(let i=0;i<170;i++){
          const x=Math.floor(noise(i+620)*W), y=i%2===0?Math.floor(noise(i+921)*32):125+Math.floor(noise(i+921)*35);
          const len=2+Math.floor(noise(i+281)*9);
          box(x,y,len,1,i%4===0?'#76506a':'#342137');
          if(i%11===0)box(x+len-2,y+1,2,2,'#916780');
        }
        for(let i=0;i<12;i++){
          const side=i%2===0?1:-1; const x=side===1?9+noise(i)*54:250+noise(i)*55; const y=133-noise(i+50)*15;const h=8+Math.floor(noise(i+1)*20);
          glow(x,y-h/2,24,'#dcb1f870');poly([[x-4,y],[x-4,y-h+5],[x,y-h],[x+4,y-h+5],[x+4,y]],[palette[6],palette[8]][i%2]);box(x-3,y-h+7,2,h-8,palette[9]);
        }
        // Hanging dripstones are silhouetted against the crystal light.
        for(let i=0;i<8;i++){
          const x=15+i*43+noise(i+123)*10, h=12+Math.floor(noise(i+533)*26);
          poly([[x-5,10],[x+7,10],[x+3,h],[x,h+5],[x-2,h]],'#342136');
          box(x-2,13,2,h-8,'#63445e');
          const drop=(t*18+i*17)%75;
          box(x+1,h+7+drop,1,2,'#c5abe991');
        }
        for(let i=0;i<5;i++){const x=((t*8+i*67)%350)-15;const y=38+Math.sin(t*1.6+i)*9+i*8;const wing=Math.floor(t*5+i)%2===0?3:-3;box(x-1,y,3,4,palette[0]);box(x-7,y+wing,6,2,palette[0]);box(x+2,y+wing,6,2,palette[0]);box(x,y,1,1,palette[6]);}
        for(const x of [42,278]){const y=92;box(x,y,2,11,palette[1]);const f=Math.floor(t*5)%3;glow(x,y-3,32+f,'#e791a27a');box(x-2,y-5-f,6,6,palette[6]);box(x,y-3,2,4,'#f6e05e');}
      } else if(scene === 'arcade'){
        box(0,0,W,H,palette[3]);glow(240,40,130,'#dc7f9f95');
        // A softly drifting cloud bank behind the skyline.
        for(let i=0;i<5;i++){
          const x=(noise(i+77)*W+t*(1+i*.22))%(W+90)-70,y=14+i*9;
          box(x,y,55,5,'#514383');box(x+8,y-3,36,3,'#59468b');box(x+16,y+5,48,2,'#3e336e');
        }
        box(253,14,25,25,palette[8]);box(249,19,33,15,palette[8]);box(253,34,25,4,palette[8]);
        for(let i=0;i<35;i++){const x=noise(i)*320,y=noise(i+77)*65;box(x,y,1,1,i%4===0?palette[9]:palette[6]);}
        for(let layer=0;layer<2;layer++){
          for(let i=0;i<12;i++){const x=i*30-12+layer*8;const h=25+noise(i+layer*50)*52;const y=125-h+layer*15;box(x,y,27,h+22,layer?palette[2]:palette[4]);for(let a=0;a<4;a++)for(let b=0;b<7;b++){if(noise(i*125+a*17+b+layer*9)>.5){const col=(Math.floor(t/3)+i+a+b)%11===0?palette[5]:palette[8];box(x+3+a*6,y+5+b*8,3,4,col);}}}
        }
        box(0,130,W,30,palette[0]);box(0,132,W,2,palette[5]);box(0,149,W,2,palette[2]);
        for(const x of [14,239]){box(x,87,65,44,palette[1]);box(x+2,89,61,12,palette[2]);glow(x+32,95,33,'#e791a27c');box(x+5,91,55,2,palette[6]);box(x+5,98,55,2,palette[8]);pixelText('ARCADE',x+20,93,Math.floor(t*1.7)%9===0?'#dcb1f8':'#f6d0dd');for(let j=0;j<3;j++){box(x+8+j*17,105,12,22,palette[3]);box(x+9+j*17,106,10,9,palette[5]);}box(x+2,129,61,2,palette[6]);}
        // Street lamps, puddle reflections, and a passing pixel car.
        for(const x of [88,232]){
          box(x,94,2,39,'#31233e');box(x-5,94,10,3,'#5d4769');glow(x,99,23,'#f6be9070');box(x-3,97,6,2,'#f6d0aa');
          for(let j=0;j<5;j++)box(x-8+j*2,141+j*2,9-j,1,'#bd877a70');
        }
        const car=(t*12+100)%390-35;
        box(car,139,30,5,'#7c4979');box(car+5,135,17,4,'#a66b8f');box(car+9,136,9,3,'#dcc7ff');box(car+3,143,5,3,'#211921');box(car+24,143,5,3,'#211921');box(car+29,140,2,2,'#f6e05e');box(car,140,2,2,'#f3758b');
        for(let i=0;i<95;i++){const x=(noise(i)*W+t*3)%W;const y=(noise(i+101)*H+t*(22+noise(i+91)*18))%H;box(x,y,1,3,'#dcc7ff30');}
        for(let i=0;i<12;i++){const x=noise(i+55)*W;box(x,140+noise(i)*20,5+noise(i+10)*15,1,i%2?palette[5]:palette[4]);}
      } else {
        box(0,0,W,H,palette[2]);glow(160,75,150,'#a25b7377');
        for(let i=0;i<10;i++){box(i*36,0,2,130,palette[1]);}
        box(0,133,W,27,palette[0]);box(0,132,W,2,palette[5]);
        for(const x of [12,248]){
          box(x,27,60,66,palette[0]);box(x+3,30,54,60,palette[3]);glow(x+30,55,37,'#dc7f9f70');box(x+29,30,2,60,palette[1]);box(x+3,59,54,2,palette[1]);
          for(let i=0;i<14;i++)box(x+4+noise(i)*50,32+noise(i+1)*55,1,1,palette[8]);
          box(x-5,111,70,6,palette[5]);box(x+1,117,5,17,palette[1]);box(x+58,117,5,17,palette[1]);
          if(scene==='workshop'){box(x+12,85,34,23,palette[0]);box(x+15,88,28,16,palette[4]);for(let i=0;i<4;i++)box(x+17,90+i*3,8+noise(i)*13,1,palette[8]);box(x+38,100,2,2,Math.floor(t*2)%2?palette[9]:palette[5]);box(x+27,108,5,3,palette[8]);}
          else{box(x+4,99,50,12,palette[1]);for(let i=0;i<6;i++)box(x+6+i*7,100,5,10,[palette[5],palette[4],palette[8]][i%3]);}
          glow(x+55,98,24,'#e791a278');box(x+52,94,8,5,palette[7]);box(x+55,99,2,12,palette[5]);
        }
      }
      for(let i=0;i<18;i++){const x=(noise(i+112)*W+Math.sin(t*.5+i)*4+W)%W;const y=(noise(i+157)*H-t*(1+i%3)+H*100)%H;box(x,y,1,1,'#dcc7ff5c');}
    }
    const loop=(time:number)=>{if(!media.matches && active && time-last>85){draw(time/1000);last=time;}frame=requestAnimationFrame(loop);};
    const update=()=>{cancelAnimationFrame(frame);draw(0);if(!media.matches)frame=requestAnimationFrame(loop);};
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry])=>{active=entry.isIntersecting;}) : null;
    observer?.observe(canvas);media.addEventListener('change',update);update();
    return()=>{cancelAnimationFrame(frame);observer?.disconnect();media.removeEventListener('change',update);};
  },[scene]);
  return <canvas ref={ref} width={320} height={160} aria-hidden="true" className="world-scenery" />;
}
