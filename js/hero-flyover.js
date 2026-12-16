(()=>{
'use strict';
function init(){
 const root=document.querySelector('.map-section .flyover-tour');
 if(!root)return;
 const $=q=>root.querySelector(q), canvas=$('canvas'), c=canvas.getContext('2d');
 if(!c)return;
 const stops=[["St. Lawrence County", "county", 0.0, 0.0, 105488, 62850, 39.3, "North Country, New York."],
 ["Ogdensburg", "city", 44.6948, -75.4863, 9123, 61824, 42.5, "Only city in the county, on the St. Lawrence River at the Oswegatchie mouth."],
 ["Heuvelton", "village", 44.6156, -75.4067, 706, 63542, 46.9, "Small village on the Oswegatchie River."],
 ["Canton", "village", 44.6, -75.1666, 6894, 62054, 21.9, "County seat and college town on the Grasse River."],
 ["Madrid", "town", 44.75, -75.1333, 1713, 64083, 36.4, "Farming town on the Grasse River. Town-level stats, point is the hamlet."],
 ["Waddington", "village", 44.8664, -75.2042, 925, 73750, 44.2, "River village on the St. Lawrence, known for bass fishing."],
 ["Massena", "village", 44.9281, -74.8919, 9898, 51458, 42.6, "Seaway town near the St. Lawrence River and the Canadian border crossings."],
 ["Norwood", "village", 44.7519, -74.9947, 1521, 54375, 49.3, "Small village on the Raquette River north of Potsdam."],
 ["Potsdam", "village", 44.6708, -74.9835, 8019, 34546, 21.7, "College town on the Raquette River, built in local red Potsdam sandstone."],
 ["Colton", "town", 44.5536, -74.9386, 1483, 69156, 50.5, "Large Adirondack foothills town on the Raquette River. Town-level stats."],
 ["Star Lake", "hamlet", 44.1556, -75.0431, 713, 57917, 49.8, "Adirondack hamlet by Star Lake in the southern county. Population from ACS 2020-2024."],
 ["Gouverneur", "village", 44.3345, -75.4694, 3560, 35752, 39.9, "Village on the Oswegatchie River in the county's southwest."]];
 // Local equirectangular projection, origin 45 N, 75 W
 const points=stops.map(([, ,lat,lng],i)=>i?[864+715*(lng+75),151+1004*(45-lat)]:[651,605]);
 const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>t*t*(3-2*t),out=t=>1-(1-clamp(t))**3;
 const coast='M184 582 L205 570 210 559 227 554 243 556 261 544 283 542 297 534 312 535 343 520 361 516 375 505 392 506 409 493 423 493 445 483 455 472 473 470 489 454 503 452 517 437 538 430 564 409 574 393 598 378 624 362 644 346 650 326 667 321 686 302 703 300 717 282 728 281 747 269 760 246 774 249 789 227 802 224 819 210 837 213 854 205 872 189 891 189 911 176 937 178 950 166 971 171 989 161 1002 163 1016 152 1037 150 1052 139 1081 137';
 const border=new Path2D(coast+' L1092 335 1098 335 1103 468 1101 468 1111 664 1118 807 1127 1059 761 1076 760 1039 707 1044 704 988 672 990 669 938 602 965 402 759 371 790 344 760 333 770 Z');
 const water=new Path2D(coast+' L1091 122 1056 121 1025 140 992 144 961 157 921 159 889 166 855 182 818 184 798 195 769 226 739 249 700 268 666 300 638 311 630 336 585 365 556 386 530 414 490 435 464 453 441 457 415 479 370 490 342 504 293 521 251 529 212 546 171 568 Z');
 const streams=[
 'M1079 149 Q1045 182 1026 178 T987 195 Q941 181 939 222 T890 229 Q875 245 890 273 T876 325 Q860 333 858 355 T868 401 Q852 427 863 441 T876 482 Q878 515 891 526 T908 599 Q942 633 933 665 T968 705 L997 714 1011 750 1044 773 1050 819 1093 862 1073 917 1110 985',
 'M1020 151 Q1004 185 981 188 T941 211 Q911 216 901 241 T860 261 Q818 291 815 323 T770 373 Q758 383 769 402 T759 445 Q744 459 755 475 T745 518 L745 553 Q730 575 755 606 T794 657 Q807 673 784 688 T816 728 L806 752 861 804 886 861 939 901',
 'M517 435 Q519 452 538 457 T555 482 Q588 482 575 508 T578 537 Q537 533 515 562 T478 614 Q476 645 450 660 T463 701 Q482 733 537 741 Q559 755 536 776 T531 798 Q555 800 573 776 T616 772 Q659 755 656 785 T699 823 L672 847 730 898 749 889 753 947 785 956 806 994 866 1013 901 1057',
 'M580 525 Q592 549 597 578 T629 618 L611 641 644 647 664 685 701 710 741 726',
 'M1031 152 Q1003 211 1024 239 T974 324 Q938 349 966 387 T997 447 L973 495 989 549 1040 601 1033 683'];
 const roads=['M421 899L531 819 543 795 614 722 658 635 692 609 745 553 796 520 876 482 955 453 1026 413 1112 390',
 'M517 435L547 455 579 524 621 534 679 556 745 553 776 601 804 680 798 730 828 798 860 974',
 'M286 564L404 511 517 435 594 399 717 285 780 270 844 228 941 213 1036 192 1089 157',
 'M518 436L552 437 621 427 670 404 769 402 868 401 969 380 1100 352',
 'M717 285L729 335 769 402 805 421 876 482 892 555 908 599 953 685 969 761 1035 851 1080 1032',
 'M941 213L931 261 894 306 868 401 876 482 852 565 843 646 785 677 717 750 695 820 760 930 833 975 895 990',
 'M517 435L478 531 486 580 453 647 483 723 543 795 621 775 670 812 711 864',
 'M745 553L766 484 769 402 818 333 894 306 963 341 1026 413'];
 // Bake illustrative relief once, with finer ridges toward the Adirondacks.
 function terrain(){
 const tile=document.createElement('canvas');tile.width=tile.height=1600;
 const g=tile.getContext('2d'),img=g.createImageData(1600,1600),a=img.data;
 let seed=47;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const noise=Float32Array.from({length:65536},rand);
 function sample(x,y){
 const i=x|0,j=y|0,u=ease(x-i),v=ease(y-j),k=(i+256*j)&65535;
 return (noise[k]*(1-u)+noise[(k+1)&65535]*u)*(1-v)+(noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u)*v;
 }
 const last=new Float32Array(1600);
 for(let y=0;y<1600;y++){
 let prev=0;
 for(let x=0;x<1600;x++){
 const k=4*(y*1600+x),m=clamp((y+x*.39-690)/920),h=sample(x/232,y/202)*95+sample(x/76,y/86)*34+sample(x/36,y/42)*16+sample(x/17,y/21)*8+sample(x/7,y/9)*4+sample(x/3,y/3)*2;
 const l=(h-prev+(h-last[x])*.7)*(8+21*m)+rand()*9+(h%7<.78?13:0)+h*.18;
 prev=last[x]=h;
 a[k]=9+l*.38;a[k+1]=44+l*.92+m*8;a[k+2]=63+l-m*6;a[k+3]=255;
 }}
 g.putImageData(img,0,0);
 g.setTransform(1.6,0,0,1.6,-256,-160);
 g.lineCap=g.lineJoin='round';
 function stroke(path,color,w){g.strokeStyle=color;g.lineWidth=w;g.stroke(path)}
 g.globalCompositeOperation='destination-in';g.fill(border);
 g.globalCompositeOperation='source-atop';
 for(const r of roads)stroke(new Path2D(r),'#bbdbcb70',1.3);
 for(const s of streams){
 const p=new Path2D(s);stroke(p,'#002439',5);stroke(p,'#48c3dd',2.5);
 }
 g.fillStyle='#1688ae';
 for(const [x,y,w,h] of [[971,714,13,23],[1026,772,10,27],[612,614,9,25],[695,788,6,21],[875,421,4,10],[1038,972,18,30],[948,932,8,17]]){
 g.save();g.translate(x,y);g.rotate(-.55);g.beginPath();
 for(let j=0;j<60;j++){
 const a=j*Math.PI/30,r=.77+.14*Math.sin(a*5+x)+.09*Math.cos(11*a)+rand()*.23;
 g.lineTo(w*r*Math.cos(a),h*r*Math.sin(a))}
 g.closePath();g.fill();g.restore()}
 g.globalCompositeOperation='source-over';
 g.fillStyle='#179abb';g.fill(lake);g.fill(water);stroke(water,'#66e7fc',1.6);
 stroke(border,'#8be3ed',2);
 return tile;
 }
 let tile,W,H,dpr;
 const card=$('.flyover-card'),numbers=root.querySelectorAll('strong'),bars=root.querySelectorAll('.flyover-chart div');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),toggle=$('.flyover-toggle');
 let index=0,from=0,time=2600,paused=motion.matches,visible=false,raf=0,last=0,shown=-1,complete=false;
 const format=n=>n.toLocaleString('en-US');
 const dots=stops.map(([name],i)=>{
 const b=document.createElement('button');b.type='button';b.title=name;b.setAttribute('aria-label','Show '+name);
 b.onclick=()=>jump(i);$('.flyover-nav').append(b);return b;
 });
 function stats(i,t){
 if(shown===i&&t>1100&&complete)return;
 complete=t>=950;
 const [name,type,,,pop,income,age,fact]=stops[i];
 if(shown!==i){
 shown=i;
 $('.flyover-type').textContent=type+' · New York';
 $('h2').textContent=name;
 numbers[1].textContent='$'+format(income);numbers[2].textContent=age;
 $('.flyover-note').textContent=i?(['Potsdam','Canton'].includes(name)?'College town: figures reflect a large student population.':fact)+ ' Income '+Math.abs(100*(income/62850-1)).toFixed(1)+'% '+(income>62850?'above':'below')+' county (calculated).':'1,826 employer establishments · 26,395 employees (2023).';
 const values=i?[income,62850]:[71.9,16.9];
 bars.forEach((el,j)=>{
 const label=i?['Local income','County income'][j]:['Homeownership','Poverty rate'][j];
 el.innerHTML='<span>'+label+'</span><i><b style="width:'+(i?100*values[j]/Math.max(...values):values[j])+'%"></b></i>'+(i?'$'+format(values[j]):values[j].toFixed(1)+'%');
 });
 dots.forEach((b,k)=>b.setAttribute('aria-current',String(k===i)));
 }
 numbers[0].textContent=format(Math.round(pop*out(t/900)));
 bars.forEach((el,j)=>el.querySelector('b').style.transform='scaleX('+out((t-j*120)/750)+')');
 }
 const duration=7300,flight=2600;
 // All geometry below shares the county's projected coordinate system.
 const sites={
  1:[526,465,27,.04],6:[962,222,21,.43],
  5:[713,272,13,.29],10:[831.7,997.8,68,-.08]
 };
 const lake=new Path2D('M825 998Q824 996 827 996L828 994 830 995Q832 992 833 994L835 995Q837 993 838 996L837 997Q840 998 837 999L835 1001 833 999Q831 998 829 1000L828 999Z');
 const E=t=>ease(clamp(t));
 function pose(i,t){
 const u=E(t/4700),s=sites[i];
 if(s){
 const [x,y,z,a]=s;
 return [x+(i===10?1.6:i===5?12:6)*(u-.5),y,z*(.94+.1*u),a+.16*(u-.5)]
 }
 const [x,y]=points[i];
 return [x,y,i?2.65+.16*u:1,(i?.13:.045)*(2*u-1)]
 }
 let origin=pose(0,0);
 function camera(){
 if(motion.matches)return pose(0,2350);
 if(time>=flight)return pose(index,time-flight);
 const t=time/flight,b=pose(index,0),v=origin;
 const u=E((t-.16)/.68),arc=Math.sin(Math.PI*u);
 const dx=b[0]-v[0],dy=b[1]-v[1],wide=Math.min(2.4,900/(Math.hypot(dx,dy)+90),v[2],b[2]);
 const zoom=wide*(v[2]/wide)**(1-E(t/.48))*(b[2]/wide)**E((t-.52)/.48);
 return [v[0]+dx*u+dy*.1*arc,v[1]+dy*u-dx*.1*arc,zoom,v[3]+(b[3]-v[3])*E(t)+.09*arc]
 }
 function jump(i){
 origin=camera();from=index;index=i;time=paused||motion.matches?flight+1000:0;
 dots.forEach((b,k)=>b.setAttribute('aria-current',String(k===i)));
 draw();sync()
 }
 const strips={1:[524.235,472.154,541.302,467.895],6:[971.681,221.251,979.697,208.089]};
 const cache={};
 function ground(id){
 if(cache[id])return cache[id];
 const [x,y,z]=sites[id],r=1600/z,t=document.createElement('canvas');
 t.width=t.height=1536;
 const g=t.getContext('2d'),k=768/r;
 g.setTransform(k,0,0,k,768-x*k,768-y*k);
 let seed=id;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const stroke=(p,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.stroke(p)};
 g.save();if(id!==5)g.clip(border);g.fillStyle='#103044';g.fillRect(x-r,y-r,2*r,2*r);
 g.save();g.translate(x,y);g.rotate(id===5?-.54:-.22);
 for(let j=-20;j<20;j++)for(let i=-20;i<20;i++){
 g.fillStyle=['#15384a','#133547','#123348','#164050','#123c47'][Math.floor(rand()*5)];
 g.fillRect(i*r/12,j*r/12,r/12-.025,r/12-.025)
 }
 g.restore();
 for(let j=0;j<1800;j++){
 const X=x+(rand()*2-1)*r,Y=y+(rand()*2-1)*r;
 for(let i=0;i<18;i++){
 let a=X+rand()*r*.057,b=Y+rand()*r*.055;
 g.fillStyle='#081e2b80';g.beginPath();g.arc(a,b,r*.006,0,7);g.fill();
 g.fillStyle=rand()>.5?'#25605e99':'#22546b88';g.beginPath();g.arc(a-r*.001,b-r*.003,r*.005,0,7);g.fill()
 }}
 for(const p of roads)stroke(new Path2D(p),'#84b1b890',r*.003);
 for(const p of streams){const line=new Path2D(p);stroke(line,'#2f8bab',.8);stroke(line,'#126688',.69)}
 const [tx,ty]=points[id];g.save();g.translate(tx,ty);g.rotate(id===5?-.44:-.15);
 if(id!==10)for(let j=-7;j<=7;j++)for(let i=-8;i<=8;i++){
 if(i*i+j*j>24+rand()*39||rand()<.12)continue;
 const a=i*1.6,b=j*1.1;
 g.strokeStyle='#7598a25c';g.lineWidth=.055;g.strokeRect(a,b,1.6,1.1);
 for(let n=0;n<10;n++){if(rand()<.21)continue;
 g.fillStyle=rand()<.14?'#b29c70':'#517582';
 g.fillRect(a+.15+n%5*.27,b+.2+Math.floor(n/5)*.45,.12+rand()*.09,.17)
 }}
 g.restore();g.restore();
 if(id===5){g.save();g.translate(712,265);g.rotate(-.51);
 g.fillStyle='#05132177';g.fillRect(-200,-160,400,160);g.restore()}
 
 if(id===5||id===10){
 const p=id===5?water:lake;
 g.fillStyle='#13658c';g.fill(p);stroke(p,'#2aa8bf',r*.022);stroke(p,'#88d8da',r*.004);
 g.save();g.clip(p);
 for(let j=0;j<8500;j++){
 const a=x+(rand()*2-1)*r,b=y+(rand()*2-1)*r;
 g.fillStyle=rand()<.4?'#61cbea42':'#062f594d';g.fillRect(a,b,r*rand()*.038,r*.0018)
 }
 g.restore()
 }
 g.setTransform(1,0,0,1,0,0);
 g.globalCompositeOperation='destination-in';
 const feather=g.createRadialGradient(768,768,485,768,768,767);
 feather.addColorStop(0,'#000');feather.addColorStop(1,'#0000');
 g.fillStyle=feather;g.fillRect(0,0,1536,1536);
 return cache[id]=t
 }
 function local(id,t,z){
 const [x,y,zoom]=sites[id],r=1600/zoom;
 c.save();c.globalAlpha=E((z-2.8)/(zoom*.44));
 if(!c.globalAlpha){c.restore();return}
 c.drawImage(ground(id),x-r,y-r,2*r,2*r);
 const path=(d,f)=>{c.fillStyle=f;c.fill(new Path2D(d))};
 const line=(d,f,w)=>{c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))};
 const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
 const dot=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 const metal=c.createLinearGradient(0,-.5,0,.5);
 metal.addColorStop(0,'#8fb1cb');metal.addColorStop(.45,'#fff');metal.addColorStop(1,'#87abc0');
 if(strips[id]){
 const [ax,ay,bx,by]=strips[id],L=Math.hypot(bx-ax,by-ay);
 if(id===6){
 const cross='M968.046 216.825L978.773 214.212';
 line(cross,'#0a1826',1.08);line(cross,'#41596a',.91);
 c.setLineDash([.48,.44]);line(cross,'#c6dfec',.067);c.setLineDash([])
 }
 c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax));
 box(-.55,-1.48,L+1.1,2.96,'#143e45');
 line('M.4 0L1 2.2H'+(L-1)+'L'+(L-.4)+' 0','#587282',.5);
 box(6,1.8,5,2.35,'#425c6c');
 for(let j=0;j<4;j++){box(6.3+j*1.25,3.4,1,.9,'#162b38');box(6.21+j*1.25,3.24,1,.85,'#89a2ae')}
 box(0,-.92,L,1.84,'#0a1826');box(.06,-.81,L-.12,1.62,'#324557');
 for(const s of [-1,1]){
 box(.15,s*.73,L-.3,.044,'#d7ecf7');
 for(let j=.2;j<L;j+=.64)dot(j,s*.97,.062,'#fff8c9');
 for(let j=0;j<4;j++){box(.15,s*(.12+j*.15),.63,.08,'white');box(L-.78,s*(.12+j*.15),.63,.08,'white')}
 box(3.2,s*.46,.84,.14,'white')
 }
 for(let j=2.5;j<L-2;j+=1.17)box(j,-.038,.64,.076,'white');
 c.save();c.translate(1.63,0);c.rotate(Math.PI/2);c.fillStyle='white';c.textAlign='center';c.font='bold 10px Arial';c.scale(.077,.077);c.fillText(id===1?'09':'05',0,3);c.restore();
 const dt=t-2.72,roll=Math.max(0,dt),d=3.62+5.82*dt-.79*roll*roll;
 const alt=Math.max(0,-dt)*1.66*(1-.66*E((dt+1)/1));
 c.translate(d,0);
 function jet(shadow){
 const body=shadow?'#06111a':metal,trim=shadow?body:'#19afbe';
 path('M.9 -.16L-.63 -2.45L-.94 -2.54L-.41 -.19L-.41 .19L-.94 2.54L-.63 2.45L.9 .16Z',body);
 path('M-1.36 -.1L-2.14 -.94H-2.36L-2.11 0L-2.36 .94H-2.14L-1.36 .1Z',trim);
 for(let s of [-1,1]){
 box(.04,s*1-.17,.82,.34,body);box(.76,s*1-.17,.12,.34,'#253d50');
 }
 path('M-2.5 0Q-1.7 -.34 -.6 -.34H1.55Q2.34 -.34 2.72 0Q2.34 .34 1.55 .34H-.6Q-1.7 .34 -2.5 0Z',body);
 if(shadow)return;
 path('M-2.63 0L-1.2 -.14L-1.1 0L-1.2 .14Z',trim);
 path('M1.93 -.25Q2.42 0 1.93 .25L1.8 .19Q2.08 0 1.8 -.19Z','#15344e');
 for(const s of [-1,1]){
 for(let j=0;j<12;j++)box(-.94+j*.21,s*.26,.09,.045,'#28495d');
 dot(-.82,2.48*s,.083,s<0?'#ff796c':'#56ffbc')
 }
 }
 c.save();c.translate(alt*.37+.09,alt*.35+.12);c.globalAlpha*=.46+.3*E(1-alt);jet(true);c.restore();
 c.translate(-alt*.29,-alt);c.scale(1+alt*.025,1+alt*.025);jet(false);
 if(roll>0&&roll<.58)for(let i=0;i<8;i++)for(let s of [-1,1])dot(-.5-roll*(i+.8),s*(.47+roll*i*.1),.06+roll*.45,'rgba(225,245,255,'+(.24*(1-roll/.58))+')')
 }else{
 const canoe=id===10;
 c.save();c.clip(canoe?lake:water);
 const route=v=>canoe?[828.3+v*1.32,997.23+.25*Math.sin(v*.86)]:[686+v*11.1,291-v*6.05-2.3*Math.sin((v-1.52)*1.63)];
 const [X,Y]=route(t),[A,B]=route(t+.01);
 const size=canoe?.62:3.3;
 for(let j=0;j<180;j++){
 const p=(j/180+t*.78)%1;
 const [u,v]=route(t-(canoe?.75:.43)-p*(canoe?1.7:1.38));
 for(const sign of [-1,1]){
 const offset=sign*size*(.24+p*1.55+.08*Math.sin(46*j));
 dot(u+(canoe?0:.38*offset),v+offset,size*(.033+.043*Math.cos(7*j)**2),'rgba(202,248,255,'+(.68*(1-p))+')')
 }}
 c.translate(X,Y);c.rotate(Math.atan2(B-Y,A-X));c.scale(size,size);
 for(let j=0;j<65;j++){
 const p=(j/65+t*.85)%1;
 for(let s of [-1,1])dot(-1.4-p*1.6,s*(.14+.22*Math.sin(j*22)),.09,'rgba(199,251,255,'+(.48*(1-p))+')')
 }
 path('M-1.7 -.48Q.94 -.72 1.95 0Q.94 .72 -1.7 .48Z','#08273c');
 if(canoe){
 path('M-2 0Q0 -1.04 2 0Q0 1.04 -2 0Z','#ffd68b');path('M-1.73 0Q0 -.88 1.73 0Q0 .88 -1.73 0Z','#a04e33');
 box(-.35,-.36,.53,.72,'#ff933f');dot(-.19,0,.26,'#142735');
 c.rotate(.7*Math.sin(4*t));box(-.05,-.42,.1,1.83,'#ffdfad');box(-.14,1.15,.28,.58,'#ffc278')
 }else{
 path('M-1.58 -.56Q1 -.73 1.96 0Q1 .73 -1.58 .56Z','#f2fbff');
 box(-1.37,-.41,1.9,.82,'#335573');box(-2,-.24,.54,.48,'#0d1927');
 box(-.74,-.36,.52,.7,'#8aa8b5');dot(-.36,-.18,.19,'#152634');
 path('M.08 -.5L.65 -.39V.39L.08 .5Z','#63d5e3');
 box(.89,-.15,.5,.3,'#84a6b3')
 }
 c.restore()
 }
 c.restore()
 }
 function draw(){
 if(!W||!H)return;
 if(!tile){try{tile=terrain()}catch(e){tile=document.createElement('canvas');tile.width=tile.height=1000;const tg=tile.getContext('2d');tg.fillStyle='#12344a';tg.fillRect(0,0,1000,1000)}}
 const [x,y,z,a]=camera(),cs=Math.cos(a),sn=Math.sin(a),sy=.69,
 h=card.offsetTop,cx=W/2,cy=h*.51,scale=Math.min(W*.73/980,h*.86/665)*z;
 const project=([X,Y])=>[cx+scale*((X-x)*cs-(Y-y)*sn),cy+scale*sy*((X-x)*sn+(Y-y)*cs)];
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
 c.save();c.translate(cx,cy);c.scale(scale,scale*sy);c.rotate(a);c.translate(-x,-y);
 c.fillStyle='#6db0bf30';
 for(let i=-900;i<2300;i+=42)for(let j=-600;j<2000;j+=42)c.fillRect(i,j,1.6/scale,1.6/scale);
 c.save();c.translate(0,11/scale);c.fillStyle='#092c42';c.strokeStyle='#23536b';c.lineWidth=1/scale;c.fill(border);c.stroke(border);c.restore();
 c.drawImage(tile,160,100,1000,1000);
 const site=time<flight*.5?from:index;
 if(sites[site]&&z>2.8)local(site,time<flight*.5?4.7:Math.max(0,(time-flight)/1000),z);
 c.restore();
 const u=clamp(time/flight);
 if(from&&index&&u<1&&!motion.matches){
 const [l,m]=project(points[from]),[r,s]=project(points[index]);
 c.beginPath();c.moveTo(l,m);
 for(let j=1;j<=50;j++){
 const f=ease(u)*j/50;c.lineTo(l+(r-l)*f,m+(s-m)*f-Math.sin(f*Math.PI)*h*.15)}
 c.strokeStyle='rgba(157,255,239,'+Math.sin(Math.PI*u)+')';c.lineWidth=1.6;c.stroke();
 }
 const active=u<.77?from:index,small=h<310;
 const taken=[];
 function dot(X,Y,r,color){c.fillStyle=color;c.beginPath();c.arc(X,Y,r,0,Math.PI*2);c.fill()}
 for(let i=1;i<points.length;i++){
 const [X,Y]=project(points[i]),on=i===active;
 if(Y>h||Y<0)continue;
 let glow=c.createRadialGradient(X,Y,0,X,Y,on?37:16);
 glow.addColorStop(0,on?'#65ffe6cc':'#42eaffaa');glow.addColorStop(1,'#00dcff00');
 dot(X,Y,on?37:16,glow);
 if(on){c.strokeStyle='#7effda';c.lineWidth=1.2;c.beginPath();c.ellipse(X,Y,14,10,0,0,7);c.stroke()}
 dot(X,Y,on?6:4,'#052033');dot(X,Y,on?4.6:2.8,on?'#72ffca':'#aeffff');
 }
 const order=[active,1,6,8,11,10,3,5,9,2,4,7];
 for(const i of new Set(order)){
 if(!i)continue;
 const [X,Y]=project(points[i]),name=stops[i][0],on=i===active;
 if(!on&&z<1.45&&![1,6,8,11,10,3].includes(i))continue;
 c.font=(on?'600 '+(small?15:18):'500 '+(small?10:13))+'px Inter, Arial';
 const w=c.measureText(name).width/2+5;
 const ty=Y+(on&&(i===5||i===10)&&z>5?40:on?-35:-12);
 if(ty<17||ty>h-15||Math.abs(X-cx)+w>W*.378)continue;
 if(!on&&active&&Math.abs(X-cx)<46&&Y<cy-17&&Y>cy-52)continue;
 if(!on&&(taken.some(([l,m,n])=>Math.abs(l-X)<n+w&&Math.abs(m-ty)<24)||points.slice(1).some(p=>{const [l,m]=project(p);return Math.abs(l-X)<w&&Math.abs(m-ty)<10})))continue;
 taken.push([X,ty,w]);
 c.textAlign='center';c.lineJoin='round';c.strokeStyle='#061726de';c.lineWidth=4;
 if(on){c.strokeStyle='#90ffe3';c.lineWidth=1;c.beginPath();c.moveTo(X,Y+Math.sign(ty-Y)*9);c.lineTo(X,ty-Math.sign(ty-Y)*12);c.stroke();c.strokeStyle='#061726';c.lineWidth=5}
 c.strokeText(name,X,ty);c.fillStyle=on?'#bcffec':'#e1f5ff';c.fillText(name,X,ty);
 }
 if(z<1.38&&!small){
 const [l,m]=project([339,439]);c.save();c.translate(l,m);c.rotate(-.34+a);c.font='italic 12px Georgia';c.fillStyle='#8bd4e6';c.textAlign='center';c.fillText('St. Lawrence River',0,0);c.restore()}
 if(u>=.77)stats(index,motion.matches?1000:Math.max(0,time-flight+600));
 }
 function resize(){
 dpr=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;
 canvas.width=W*dpr;canvas.height=H*dpr;draw();
 }
 function tick(now){
 if(last)time+=Math.min(now-last,100);last=now;
 if(time>=duration){origin=pose(index,4700);from=index;index=(index+1)%stops.length;time-=duration}
 draw();raf=requestAnimationFrame(tick);
 }
 function sync(){
 cancelAnimationFrame(raf);last=0;
 toggle.setAttribute('aria-label',paused?'Play flyover':'Pause flyover');
 if(!paused&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 toggle.onclick=()=>{paused=!paused;sync()};
 motion.addEventListener('change',()=>{paused=motion.matches;jump(index)});
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(root);
 new ResizeObserver(resize).observe(canvas);resize();sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
