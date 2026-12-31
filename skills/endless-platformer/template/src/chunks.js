// Hand-made road sections, in tiles. Row 0 is the top, row 14 the bottom, FLOOR is row 11.
// Rules, checked by `npm run check`:
//  - the first 3 and last 3 columns are ground at row 11, so any section can follow any other
//  - steps rise at most 3 rows and gaps are at most 6 wide (5 without a dash)
//  - roofs are solid from below: leave 2 empty rows under them and room to jump up from the side
// ground [from,to,top] · roofs [from,to,row] · clouds [from,row] 3 wide, fade after landing
// spikes/springs/walkers x · rocks [x,topRow,bottomRow] need a dash · flyers [x,row] · items [x,row,count] · bonus [x,row]
export const CHUNKS=[
{id:'start',tier:0,w:22,ground:[[0,21,11]],items:[[13,10,5]]},
{id:'roof-stars',tier:1,w:24,ground:[[0,23,11]],roofs:[[9,12,8]],walkers:[18],items:[[9,7,4]],bonus:[11,7]},
{id:'first-gap',tier:1,w:24,ground:[[0,9,11],[12,23,11]],walkers:[18],items:[[9,8,4]],bonus:[15,10]},
{id:'low-hill',tier:1,w:24,ground:[[0,6,11],[7,13,9],[14,23,11]],items:[[7,8,5],[16,10,4]],bonus:[12,8]},
{id:'two-gaps',tier:1,w:26,ground:[[0,7,11],[10,15,11],[18,25,11]],items:[[7,8,3],[15,8,3]],bonus:[13,10]},
{id:'one-spike',tier:1,w:24,ground:[[0,23,11]],spikes:[11],walkers:[18],items:[[10,7,3]],bonus:[14,10]},
{id:'roof-steps',tier:1,w:26,ground:[[0,25,11]],roofs:[[6,9,8],[11,15,5]],items:[[6,7,4],[11,4,5]],bonus:[14,4]},
{id:'gap-spike',tier:2,w:28,ground:[[0,8,11],[12,27,11]],spikes:[18],walkers:[23],items:[[8,8,5],[17,7,3]],bonus:[14,10]},
{id:'spring-roof',tier:2,w:28,ground:[[0,27,11]],springs:[8],roofs:[[11,16,4]],walkers:[18],items:[[11,3,6],[8,6,1]],bonus:[15,3]},
{id:'flyer-gap',tier:2,w:26,ground:[[0,10,11],[13,25,11]],flyers:[[18,8]],items:[[10,8,4]],bonus:[21,10]},
{id:'rock-wall',tier:2,w:26,ground:[[0,25,11]],rocks:[[12,3,10]],items:[[14,10,5]],bonus:[20,10]},
{id:'valley',tier:2,w:27,ground:[[0,5,11],[6,10,9],[13,18,12],[19,26,11]],walkers:[],items:[[6,8,4],[13,11,5]],bonus:[16,11]},
{id:'stepping-roofs',tier:2,w:26,ground:[[0,6,11],[19,25,11]],roofs:[[9,11,10],[14,16,9]],items:[[9,9,3],[14,8,3]],bonus:[21,10]},
{id:'islands',tier:3,w:29,ground:[[0,7,11],[12,15,11],[20,28,11]],items:[[8,7,4],[16,7,4]],bonus:[14,10]},
{id:'cloud-hop',tier:3,w:28,ground:[[0,6,11],[20,27,11]],clouds:[[9,10],[14,10]],items:[[9,9,3],[14,9,3]],bonus:[22,10]},
{id:'spike-row',tier:3,w:30,ground:[[0,29,11]],spikes:[9,16],walkers:[23],items:[[8,7,3],[15,7,3]],bonus:[13,10]},
{id:'high-ridge',tier:3,w:28,ground:[[0,5,11],[6,9,8],[12,15,6],[18,27,11]],items:[[6,7,3],[12,5,4]],bonus:[15,5]},
{id:'smash-and-duck',tier:3,w:30,ground:[[0,29,11]],rocks:[[10,3,10]],flyers:[[18,8]],spikes:[24],items:[[12,10,4],[23,7,3]],bonus:[15,10]},
{id:'spring-pit',tier:3,w:29,ground:[[0,9,11],[20,28,11]],springs:[7],roofs:[[12,16,6]],items:[[8,4,3],[12,5,5]],bonus:[15,5]},
{id:'wide-islands',tier:4,w:31,ground:[[0,8,11],[14,17,11],[22,30,11]],flyers:[[26,7]],items:[[9,7,5],[18,7,4]],bonus:[16,10]},
{id:'stones',tier:4,w:29,ground:[[0,6,11],[10,12,11],[16,18,11],[22,28,11]],items:[[7,8,3],[13,8,3],[19,8,3]],bonus:[17,10]},
{id:'cloud-road',tier:4,w:31,ground:[[0,5,11],[23,30,11]],clouds:[[8,10],[13,9],[18,10]],items:[[8,9,3],[13,8,3],[18,9,3]],bonus:[25,10]},
{id:'gap-smash',tier:4,w:30,ground:[[0,8,11],[12,29,11]],rocks:[[18,3,10]],spikes:[24],items:[[8,8,5],[20,10,3]],bonus:[26,10]},
{id:'walker-gang',tier:4,w:30,ground:[[0,29,11]],walkers:[9,12,19,22],items:[[9,7,4],[19,7,4]],bonus:[26,10]},
{id:'leap',tier:4,w:27,ground:[[0,8,11],[15,26,11]],items:[[9,8,6]],walkers:[21],bonus:[18,10]}
];
