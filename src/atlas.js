// Avenues run north-south. Five avenues and three cross streets per district.
export const DX=64,DZ=136,X=7,Z=4,halfX=(X+.5)*DX,halfZ=(Z+.5)*DZ;
export const floor=(x,z=0)=>Math.abs(x-Math.round(x/DX)*DX)>5.4&&Math.abs(z-Math.round(z/DZ)*DZ)<62?.14:0;
export const districts=[
 ['Breakwater','Quayside sheds, freight stacks and gantry cranes','#60c6d8','port'],
 ['Northstar','Stepped towers and glass curtain walls','#8cacf5','tower'],
 ['Ironworks','Kiln halls, pipe racks and silos','#ed895d','mill'],
 ['Solana','Terracotta arches, tiled roofs and plazas','#fab361','arcade'],
 ['Pacific Heights','Hillside villas and palm-lined boulevards','#92d7a4','villa'],
 ['Neon Mile','Cinema marquees, hotels and retail strips','#e88dba','neon'],
 ['West Marina','White hotels and blue sun decks','#62d9bc','resort'],
 ['Civic Square','Colonnades and copper-roofed halls','#d1b19c','civic'],
 ['East Junction','Freight depots and shipping yards','#d3c875','depot']
];
export const sector=(i,j)=>Math.floor((i+X)/5)+3*Math.floor((j+Z)/3);
export const address=(i,j)=>(i+X)+(j+Z)*15;
export const coords=id=>[id%15-X,Math.floor(id/15)-Z];
export const blockAt=(x,z)=>address(Math.max(-X,Math.min(X,Math.round(x/DX))),Math.max(-Z,Math.min(Z,Math.round(z/DZ))));
export const districtOf=id=>sector(...coords(id));
export const center=d=>address((d%3-1)*5,(Math.floor(d/3)-1)*3);
export const avenue=id=>['Harbor','Reef','Drift','Anchor','Lake','Juniper','Vale','Pacific','Orchid','Sunset','York','Atlas','Vista','Liberty','Bay'][id%15]+' & '+['9th','8th','7th','6th','5th','4th','3rd','2nd','1st'][Math.floor(id/15)];

