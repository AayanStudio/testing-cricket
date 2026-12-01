// EDIT THIS FILE to update teams, players, fixtures, standings and news.
// "TBD" = not yet announced. Replace with real info when available.
const mk=(team,names)=>names.map((n,i)=>({id:team[0]+(i+1),team,name:n,jersey:"TBD",role:"Role TBD",bat:"TBD",bowl:"TBD",matches:"TBD",runs:"TBD",wickets:"TBD",ach:"TBD",photo:""}));
window.DATA={
 tournament:{name:"The Ultimate Cricket Showdown",tz:"Asia/Karachi"},
 teams:{
  storm:{id:"storm",name:"Storm Riders",short:"SR",logo:"",c1:"#168BFF",c2:"#19D3A2",captain:"Captain TBD",desc:"Storm Riders bring calm, tide-turning cricket. Team profile to be added.",stats:{Matches:0,Won:0,Lost:0,"Highest score":"TBD"}},
  blaze:{id:"blaze",name:"Blaze XI",short:"BX",logo:"",c1:"#FF3B3B",c2:"#FF9A2E",captain:"Captain TBD",desc:"Blaze XI play with fire from the first ball. Team profile to be added.",stats:{Matches:0,Won:0,Lost:0,"Highest score":"TBD"}}
 },
 players:[
  ...mk("storm",["Storm Player 1 (TBD)","Storm Player 2 (TBD)","Storm Player 3 (TBD)","Storm Player 4 (TBD)","Storm Player 5 (TBD)","Storm Player 6 (TBD)"]),
  ...mk("blaze",["Blaze Player 1 (TBD)","Blaze Player 2 (TBD)","Blaze Player 3 (TBD)","Blaze Player 4 (TBD)","Blaze Player 5 (TBD)","Blaze Player 6 (TBD)"])
 ],
 fixtures:[
  {id:1,no:1,home:"storm",away:"blaze",start:"2026-12-02T14:00:00+05:00",venue:"Venue TBD",status:"upcoming",result:"",winner:"",toss:"TBD",hs:"",as:"",bat:"",runs:"",wkts:"",overs:""}
 ],
 standings:[{team:"storm",p:0,w:0,l:0,pts:0,nrr:"—"},{team:"blaze",p:0,w:0,l:0,pts:0,nrr:"—"}],
 news:[
  {tag:"Fixture",title:"Storm Riders meet Blaze XI on 2 December",text:"The opening showdown begins at 2:00 PM PKT. Venue to be announced."},
  {tag:"Squads",title:"Squad announcements coming soon",text:"Official player lists will be published here once confirmed."},
  {tag:"Tickets",title:"Match-day information TBD",text:"Entry and venue details will be shared closer to the match."}
 ]
};
