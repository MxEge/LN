// Lintas Gunung menuju Bromo: satu putaran 80 km (sekitar 2 jam pada 40 km/jam).
// pulang-pergi: di ujung rute, posisi dihitung mundur dari akhir ke awal
const arahBalik=(z,L)=>((z%(2*L))+2*L)%(2*L)>L,bolak=(z,L)=>{const m=((z%(2*L))+2*L)%(2*L);return m>L?2*L-m:m};
const PUTARAN=80000,urut=z=>bolak(z,PUTARAN);
// [mulai (km), jenis, nama tempat]
const ETAPE=[[0,'ladang','PROBOLINGGO'],[6,'hutan','LUMBANG'],[12,'desa','SUKAPURA'],[16,'hutan','HUTAN SUKAPURA'],[23,'desa','NGADISARI'],
 [26,'ladang','LERENG NGADISARI'],[30,'desa','CEMORO LAWANG'],[33,'pasir','LAUTAN PASIR'],[37,'pasir','PASIR BERBISIK'],[40,'savana','BUKIT TELETUBBIES'],
 [47,'hutan','JEMPLANG'],[53,'danau','RANU PANI'],[57,'hutan','HUTAN SENDURO'],[65,'desa','NGADAS'],[69,'ladang','TOSARI'],[75,'hutan','PENANJAKAN']];
const etapeKe=z=>{const m=urut(z)/1000;let i=ETAPE.length-1;while(ETAPE[i][0]>m)i--;return i};
// bobot 0..1 di dalam rentang km, dengan peralihan 150 m
const rentang=(z,a,b)=>{const m=urut(z),t=Math.max(0,Math.min(1,Math.min(m-a*1000,b*1000-m)/150));return t*t*(3-2*t)};
const pasirDi=z=>rentang(z,33,40),datarDi=z=>rentang(z,33,47),danauDi=z=>rentang(z,53,57);
// frekuensi dihitung per putaran agar sambungan ujung ke awal mulus
const gel=(z,n)=>z*n*Math.PI*2/PUTARAN;
const rxGunung=z=>14*(.6+.4*Math.sin(gel(z,41)))*Math.sin(gel(z,531)+Math.sin(gel(z,97)))*(1-.65*datarDi(z))+7*Math.sin(gel(z,223)+1),
 ryGunung=z=>(12*Math.sin(gel(z,98))+3*Math.sin(gel(z,271))+9*Math.sin(gel(z,13)))*(1-datarDi(z))*(1-danauDi(z));
const tanahGunung=(u,z)=>{const a=Math.abs(u),y=ryGunung(z),f=datarDi(z),d=danauDi(z);
 let lereng=a<7?0:u>0?Math.min((a-7)*.6,20+6*Math.sin(z/41+u/17)):-Math.min((a-7)*.45,15+4*Math.sin(z/33+u/23));
 if(u<-7)lereng=lereng*(1-d)+d*(-Math.min((a-7)*.45,3.5)+Math.max(0,a-60)*.45);
 const rata=a<9?0:.7*Math.sin(z/19+u/11)*Math.min(1,(a-9)/20)+Math.max(0,a-110)*.35;
 // savana: bukit-bukit bulat di kedua sisi
 const bukit=rentang(z,40,47)*Math.max(0,Math.min(1,(a-14)/25))*11*Math.max(0,Math.sin(z/47+u/90)*Math.sin(u/21+z/230)+.35);
 return y-(a>4.6?.25:.05)+lereng*(1-f)+rata*f+bukit};

// tinggi permukaan tanah yang benar-benar tergambar (segitiga mesh), bukan rumus halusnya
const KOLOM=[-190,-135,-90,-60,-40,-28,-18,-11,-7,-4.6,4.6,7,11,18,28,40,60,90,135,190];
const tinggiTanah=(u,z)=>{const z0=Math.floor(z/5)*5,t=(z-z0)/5;let i=0;while(i<KOLOM.length-2&&u>KOLOM[i+1])i++;
 const a=KOLOM[i],b=KOLOM[i+1],s=Math.max(0,Math.min(1,(u-a)/(b-a))),p=tanahGunung(a,z0),q=tanahGunung(b,z0),r=tanahGunung(a,z0+5),w=tanahGunung(b,z0+5);
 return s+t<=1?p+(q-p)*s+(r-p)*t:w+(r-w)*(1-s)+(q-w)*(1-t)};
