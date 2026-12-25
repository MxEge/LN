// Lintas Pantai: satu putaran 40 km (sekitar 1 jam pada 40 km/jam).
// jenis: 0 wisata, 1 nelayan, 2 dermaga, 3 tebing, 4 kelapa, 5 bakau, 6 tambak garam, 7 pelabuhan, 8 sawah, 9 tanjung mercusuar
const PUTARAN_P=40000,ETAPE_P=[[0,0,'PANTAI PASIR PUTIH'],[2,4,'KEBUN KELAPA'],[4.5,1,'KAMPUNG NELAYAN'],[6,6,'TAMBAK GARAM'],[9,5,'HUTAN BAKAU'],
 [11.5,2,'DERMAGA LAMA'],[13,8,'SAWAH PESISIR'],[16,3,'TEBING KARANG'],[19,9,'TANJUNG MERCUSUAR'],[21,0,'TELUK HIJAU'],[23.5,7,'PELABUHAN IKAN'],
 [25.5,4,'NYIUR MELAMBAI'],[28,6,'LADANG GARAM'],[30,3,'KARANG BOLONG'],[32.5,5,'MUARA BAKAU'],[34.5,1,'DESA NELAYAN'],[36,8,'HAMPARAN SAWAH'],[38,0,'PANTAI SENJA']];
const etapePantai=z=>{const m=bolak(z,PUTARAN_P)/1000;let i=ETAPE_P.length-1;while(ETAPE_P[i][0]>m)i--;
 const[km,jenis,nama]=ETAPE_P[i],akhir=i+1<ETAPE_P.length?ETAPE_P[i+1][0]:PUTARAN_P/1000;const a=(m-km)*1000,b=(akhir-m)*1000,r=arahBalik(z,PUTARAN_P);return{jenis,nama,dalam:r?b:a,sisa:r?a:b}};
// naik halus di kawasan tebing dan tanjung
const rentangP=(z,daftar,peralihan)=>{const e=etapePantai(z);if(!daftar.includes(e.jenis))return 0;
 const sambungKiri=daftar.includes(etapePantai(z-e.dalam-1).jenis),sambungKanan=daftar.includes(etapePantai(z+e.sisa+1).jenis),
  t=Math.max(0,Math.min(1,Math.min(sambungKiri?1e9:e.dalam,sambungKanan?1e9:e.sisa)/peralihan));return t*t*(3-2*t)};
