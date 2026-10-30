// Vakit tanımları, şehirler, renkler ve namaz bölümleri.

export const VK=[
 {k:"sabah",n:"Sabah",t:"imsak",tl:"İmsak",to:"Sabah’a"},
 {k:"gunes",n:"Güneş",t:"gunes",tl:"Güneş",to:"Güneş’e",sun:true},
 {k:"ogle",n:"Öğle",t:"ogle",tl:"Öğle",to:"Öğle’ye"},
 {k:"ikindi",n:"İkindi",t:"ikindi",tl:"İkindi",to:"İkindi’ye"},
 {k:"aksam",n:"Akşam",t:"aksam",tl:"Akşam",to:"Akşam’a"},
 {k:"yatsi",n:"Yatsı",t:"yatsi",tl:"Yatsı",to:"Yatsı’ya"}
];
export const PRAY=VK.filter(v=>!v.sun);
export const CITIES=[["Adana",37.0000,35.3213],["Ankara",39.9334,32.8597],["Antalya",36.8969,30.7133],["Aydın",37.8560,27.8416],["Balıkesir",39.6484,27.8826],["Bursa",40.1885,29.0610],["Denizli",37.7765,29.0864],["Diyarbakır",37.9144,40.2306],["Elazığ",38.6810,39.2264],["Erzurum",39.9043,41.2679],["Eskişehir",39.7767,30.5206],["Gaziantep",37.0662,37.3833],["Hatay",36.2021,36.1600],["İstanbul",41.0082,28.9784],["İzmir",38.4237,27.1428],["Kahramanmaraş",37.5858,36.9371],["Kayseri",38.7312,35.4787],["Kocaeli",40.8533,29.8815],["Konya",37.8746,32.4932],["Malatya",38.3552,38.3095],["Manisa",38.6191,27.4289],["Mardin",37.3212,40.7245],["Mersin",36.8121,34.6415],["Sakarya",40.7569,30.3781],["Samsun",41.2867,36.3300],["Sivas",39.7477,37.0179],["Şanlıurfa",37.1591,38.7969],["Tekirdağ",40.9781,27.5117],["Trabzon",41.0015,39.7178],["Van",38.4891,43.4089]];
export const VCOL={sabah:{g:"linear-gradient(140deg,#FFE3EA,#FFF1E0)",t:"#5A2F3D",c:"#FF7F9E"},ogle:{g:"linear-gradient(140deg,#FFF4CC,#FFE8C2)",t:"#5A4210",c:"#F5A623"},ikindi:{g:"linear-gradient(140deg,#FFE6D6,#FFDCDC)",t:"#5A2E1A",c:"#FF7A45"},aksam:{g:"linear-gradient(140deg,#EFE6FF,#FFE4EF)",t:"#3E2A66",c:"#A66CFF"},yatsi:{g:"linear-gradient(140deg,#E3E9FF,#E9E3FF)",t:"#24306B",c:"#4D6BFF"},bos:{g:"linear-gradient(140deg,#E8EBFF,#F1E9FF)",t:"#2B2F66",c:"#5B6CFF"},step:{g:"linear-gradient(140deg,#FFEDE6,#FFE7EF)",t:"#5A2B23",c:"#FF7A59"},done:{g:"linear-gradient(140deg,#DDF8EE,#DFF2FF)",t:"#145A44",c:"#22B07D"}};

export const ORDER=["aksam","yatsi","ogle","ikindi","sabah"];

/* ---------- namaz bölümleri ---------- */
export const PARTS={
 sabah:[{n:"Sünnet",r:2,t:"sunnet",opt:true},{n:"Farz",r:2,t:"farz"}],
 ogle:[{n:"İlk sünnet",r:4,t:"sunnet",opt:true},{n:"Farz",r:4,t:"farz"},{n:"Son sünnet",r:2,t:"sunnet",opt:true}],
 ikindi:[{n:"Sünnet",r:4,t:"sunnetG",opt:true},{n:"Farz",r:4,t:"farz"}],
 aksam:[{n:"Farz",r:3,t:"farz"},{n:"Sünnet",r:2,t:"sunnet",opt:true}],
 yatsi:[{n:"İlk sünnet",r:4,t:"sunnetG",opt:true},{n:"Farz",r:4,t:"farz"},{n:"Son sünnet",r:2,t:"sunnet",opt:true},{n:"Vitir",r:3,t:"vitir"}]
};
export const VN=Object.fromEntries(VK.map(v=>[v.k,v]));
