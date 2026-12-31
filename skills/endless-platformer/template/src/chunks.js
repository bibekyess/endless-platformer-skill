// Hand-made road sections, in tiles. Row 0 is the top, row 14 the bottom, FLOOR is row 11.
// Rules, checked by `npm run check`:
//  - the first 3 and last 3 columns are ground at row 11, so any section can follow any other
//  - steps rise at most 3 rows and gaps are at most 6 wide (5 without a dash)
//  - roofs are solid from below: leave 2 empty rows under them and room to jump up from the side
// ground [from,to,top] · roofs [from,to,row] · clouds [from,row] 3 wide, fade after landing
// burrs/drums/onggi x · rocks [x,topRow,bottomRow] need a dash · wisps [x,row] · gimbap [x,row,count] · gift [x,row]
export const CHUNKS=[
{id:'start',tier:0,w:22,ground:[[0,21,11]],gimbap:[[13,10,5]]},
{id:'roof-snack',tier:1,w:24,ground:[[0,23,11]],roofs:[[9,12,8]],onggi:[18],gimbap:[[9,7,4]],gift:[11,7]},
{id:'first-gap',tier:1,w:24,ground:[[0,9,11],[12,23,11]],onggi:[18],gimbap:[[9,8,4]],gift:[15,10]},
{id:'low-hill',tier:1,w:24,ground:[[0,6,11],[7,13,9],[14,23,11]],gimbap:[[7,8,5],[16,10,4]],gift:[12,8]},
{id:'two-gaps',tier:1,w:26,ground:[[0,7,11],[10,15,11],[18,25,11]],gimbap:[[7,8,3],[15,8,3]],gift:[13,10]},
{id:'one-burr',tier:1,w:24,ground:[[0,23,11]],burrs:[11],onggi:[18],gimbap:[[10,7,3]],gift:[14,10]},
{id:'roof-steps',tier:1,w:26,ground:[[0,25,11]],roofs:[[6,9,8],[11,15,5]],gimbap:[[6,7,4],[11,4,5]],gift:[14,4]},
{id:'gap-burr',tier:2,w:28,ground:[[0,8,11],[12,27,11]],burrs:[18],onggi:[23],gimbap:[[8,8,5],[17,7,3]],gift:[14,10]},
{id:'drum-roof',tier:2,w:28,ground:[[0,27,11]],drums:[8],roofs:[[11,16,4]],onggi:[18],gimbap:[[11,3,6],[8,6,1]],gift:[15,3]},
{id:'wisp-gap',tier:2,w:26,ground:[[0,10,11],[13,25,11]],wisps:[[18,8]],gimbap:[[10,8,4]],gift:[21,10]},
{id:'rock-wall',tier:2,w:26,ground:[[0,25,11]],rocks:[[12,3,10]],gimbap:[[14,10,5]],gift:[20,10]},
{id:'valley',tier:2,w:27,ground:[[0,5,11],[6,10,9],[13,18,12],[19,26,11]],onggi:[],gimbap:[[6,8,4],[13,11,5]],gift:[16,11]},
{id:'stepping-roofs',tier:2,w:26,ground:[[0,6,11],[19,25,11]],roofs:[[9,11,10],[14,16,9]],gimbap:[[9,9,3],[14,8,3]],gift:[21,10]},
{id:'islands',tier:3,w:29,ground:[[0,7,11],[12,15,11],[20,28,11]],gimbap:[[8,7,4],[16,7,4]],gift:[14,10]},
{id:'cloud-hop',tier:3,w:28,ground:[[0,6,11],[20,27,11]],clouds:[[9,10],[14,10]],gimbap:[[9,9,3],[14,9,3]],gift:[22,10]},
{id:'burr-row',tier:3,w:30,ground:[[0,29,11]],burrs:[9,16],onggi:[23],gimbap:[[8,7,3],[15,7,3]],gift:[13,10]},
{id:'high-ridge',tier:3,w:28,ground:[[0,5,11],[6,9,8],[12,15,6],[18,27,11]],gimbap:[[6,7,3],[12,5,4]],gift:[15,5]},
{id:'smash-and-duck',tier:3,w:30,ground:[[0,29,11]],rocks:[[10,3,10]],wisps:[[18,8]],burrs:[24],gimbap:[[12,10,4],[23,7,3]],gift:[15,10]},
{id:'drum-pit',tier:3,w:29,ground:[[0,9,11],[20,28,11]],drums:[7],roofs:[[12,16,6]],gimbap:[[8,4,3],[12,5,5]],gift:[15,5]},
{id:'wide-islands',tier:4,w:31,ground:[[0,8,11],[14,17,11],[22,30,11]],wisps:[[26,7]],gimbap:[[9,7,5],[18,7,4]],gift:[16,10]},
{id:'stones',tier:4,w:29,ground:[[0,6,11],[10,12,11],[16,18,11],[22,28,11]],gimbap:[[7,8,3],[13,8,3],[19,8,3]],gift:[17,10]},
{id:'cloud-road',tier:4,w:31,ground:[[0,5,11],[23,30,11]],clouds:[[8,10],[13,9],[18,10]],gimbap:[[8,9,3],[13,8,3],[18,9,3]],gift:[25,10]},
{id:'gap-smash',tier:4,w:30,ground:[[0,8,11],[12,29,11]],rocks:[[18,3,10]],burrs:[24],gimbap:[[8,8,5],[20,10,3]],gift:[26,10]},
{id:'onggi-gang',tier:4,w:30,ground:[[0,29,11]],onggi:[9,12,19,22],gimbap:[[9,7,4],[19,7,4]],gift:[26,10]},
{id:'leap',tier:4,w:27,ground:[[0,8,11],[15,26,11]],gimbap:[[9,8,6]],onggi:[21],gift:[18,10]}
];
