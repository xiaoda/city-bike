const garden='https://www.yugarden.com.cn/Page/WxyGarden/notice.html'
const temple='https://shchm.org/shchm/'
const history='https://shchm.org/history/'
const lake='https://www.shda.gov.cn/dawh/csjy/202509/t20250919_75917.html'
const town='https://www.jfdaily.com/wx/detail.do?id=625555'
const lane='https://m.thepaper.cn/newsDetail_forward_2646940'
const rebuild='https://www.shhuangpu.gov.cn/uploadfile/865B344798AE48F8B467FBDEE8536A01_%E6%8E%AA%E6%96%BD_1.pdf'
const fuyouSchool='https://www.shangnaxue.net/school/1161622239731015682.html'
const district='https://www.sohu.com/a/302817862_809597'
const ten='https://www.021school.cn/schools/16523'
const jingye='https://www.shmeea.edu.cn/download/20250527/14.pdf'
const wenmiao='https://www.meet-in-shanghai.net/cn/shanghai-cultural-relics-protection-unit/shanghai-confucian-temple-848620/'
const palace='https://www.jfdaily.com/wx/detail.do?id=41848'
export const places=[
 ['豫园',69,-144,'古典园林','从九曲桥北端向园门走去，池面让位于白墙与叠石。三穗堂、万花楼和点春堂分布在园内不同的院落之间。',garden],
 ['湖心亭',40,-73,'茶楼','两层木构茶楼立在荷花池中，九曲桥从亭边折向南北两岸。沿着折线移动视角，可以看到它与豫园南门的相对位置。',lake],
 ['九曲桥',20,-59,'桥梁','从九曲桥广场出发，桥面几次折转，绕过湖心亭，再通向豫园南门。图中的桥沿开放地图折线绘制。',lake],
 ['上海城隍庙',107,49,'道教庙宇','山门朝向方浜中路。这里在 1994 年恢复开放，此后历经多次修复。沿着庙前的方浜中路向西走，就能回到上海老街。',history],
 ['上海老街',-241,172,'街市','从河南南路东行进入方浜中路，街口的牌坊标出上海老街西端。店铺与老城厢的南北小街在这里交错。',town],
 ['福佑旧里',194,-85,'历史街区','安仁街以东，细碎的巷道穿过低矮住宅。这里曾是旧式里弄密集的街坊，本图只示意空间关系，不能据此判断单户历史。',lane],
 ['三穗堂',28,-122,'园林厅堂','位于豫园南门内，面向园林南侧。可从这里对照园门与荷花池的位置。',garden],
 ['点春堂',84,-168,'园林厅堂','豫园东北一带的厅堂。1853 年，上海小刀会起义曾在这里设立指挥所。',garden],
 ['豫园商城',-34,-39,'街市','旧校场路与荷花池之间的街巷串起多座商楼，向南可达方浜中路。',town],
 ['沉香阁',-137,-148,'历史建筑','福佑路南侧的建筑群，沿沉香阁路向东可到旧校场路。',null],
 ['方浜中路',-40,96,'街道','沿旧方浜的走向穿过老城厢。由西向东，可以依次找到旧校场路、庙门与安仁街。',town],
 ['万花楼',62,-180,'园林建筑','万花楼靠近豫园北墙。楼前的银杏与广玉兰、楼南的湖石假山，是辨认这座楼的几个线索。',garden],
 ['安仁街',136,-54,'街道','豫园东侧的街道。街西是园墙与庙宇，东侧通向福佑地块的里弄。',lane],
 ['旧校场路',-59,-26,'街道','从福佑路往南，穿过豫园商城西侧，抵达方浜中路。',town],
 ['福佑路',-5,-203,'街道','豫园北缘的东西向街道，在安仁街与园东北角相遇。',garden],
 ['河南南路',-289,142,'街道','与方浜中路相交，是进入上海老街西口的地理参照。',town],
 ['福佑路第一小学',152.38,-164.97,'小学旧址','从安仁街往东，福佑路南侧的 144 号曾是福佑路第一小学。校门朝北，从福佑路往里走，左手边是操场，前面是四层教学楼。',fuyouSchool],
 ['上海市第十中学',-260,1121,'中学','永宁街上的市十中学。沿街的一排校舍顺着街巷斜向展开，绕到楼后，可以看到围合的内院。',ten],
 ['敬业中学',-326,990,'中学','从文庙路往南，到蓬莱路之间是敬业中学的校园。隔着文庙路，可以望见文庙的屋脊。',jingye],
 ['上海文庙',-348,878,'庙学','从文庙路的牌坊进院，沿着殿宇和庭院往里走。学校、书店与周末书市，是这一带几代人共同的记忆。',wenmiao],
 ['南市区少年宫',-449,969,'少年宫 · 约址','文庙路西段的少年宫。地图只标门牌所在的大致路段，不指认具体楼宇。',palace],
] as const



// 单独保留归属与来源；资料的出版年不等于建筑建造年。
const park='https://www.yugarden.com.cn/page/ArticleView/history-scenery.html'
const halls='https://www.shwm.gov.cn/TrueCMS/shwmw/wmyw/content/00f4b481-2ab5-48fb-a61f-30595576c96b.html'
const chx='https://www.fjdh.cn/ffzt/fjhy/ahsy2012/10/094208187208.html'
const fuyou='https://www.thepaper.cn/newsDetail_forward_26420334'
const market='https://www.yuyuantm.com.cn/uploads/20200409133057/f.pdf#page=4'
const street='https://zh.wikipedia.org/wiki/方浜中路'
const collection='https://www.laomiao.com.cn/about/history.html'
const school='https://bkso.baidu.com/item/旧校场路/24184728'
const henan='https://zh.wikipedia.org/wiki/河南南路_(上海)'
type RecordItem=[string,string,string,string,number?]
const repair:RecordItem=['1956—1961','修复与重开','豫园用五年时间修复园林，1961 年 9 月重新向公众开放。',park]
const road:RecordItem=['1913','填浜筑路','方浜被填成道路。今天方浜中路的弯折，仍能让人联想到这条水道。',street]
const fair:RecordItem=['1999','老街戏台','方浜中路上看似古老的戏台，建于这一年。',town]
const lanes:RecordItem=['2018','旧里进入征收阶段','福佑地块的旧改报道记录了安仁街东侧的居住环境与街巷范围。',lane]
const renew:RecordItem=['2022','地块更新','福佑地块项目签订国有建设用地使用权出让合同。规划不等同于建成现状。',rebuild]
const walk:RecordItem=['2023','沿街改造','福佑路的街区提升从丽水路延伸到安仁街，沿途涉及商场和公共空间。',fuyou]
const crossing:RecordItem=['1784','池、亭与桥','布商集资重建湖中亭台，添设九曲桥，把亭子和池塘南北两岸连在一起。',lake]
const uprising:RecordItem=['1853','小刀会起义','点春堂一度成为上海小刀会起义的指挥所。','https://lhsr.sh.gov.cn/jnylwh/20231226/7e0e5bc9e2e348dc8ce0f6acbb6cc274.html']
const filenames=["Huxinting_or_Woo_Sing_Ding_(湖心亭),_Old_City,_Shanghai.jpg","1936-01_1936年的上海城隍庙.jpg","C._1921_Yu_Garden_in_Shanghai.jpg","Chinesische_Strassen_Szene_in_Shanghai_1903.jpg","Old_city,_Shanghai_(NYPL_Hades-2359399-4043755).jpg","The_Temple_of_the_Town_Deity_in_Shanghai_in_1871.jpg","Shanghai._City_Tea_House_(NYPL_Hades-2359426-4043782).jpg"]
export const photos=[
 ['1905','湖心亭与池中倒影','着色影像 · 作者不详，布里斯托大学中国历史影像项目'],
 ['1936','城隍庙前','沈善昌编《邑庙风光》 · 大上海出版社'],
 ['约 1921','水上的楼阁','作者不详 · 馆藏说明推测为豫园，具体地点未确认'],
 ['1903','上海街景','历史明信片 · 街道名称未确认'],
 ['1907','上海老城水岸','纽约公共图书馆 · 街区影像，未定位到具体街巷'],
 ['1871','《上海县志》城隍庙图','应宝时 · 县志图绘，非摄影'],
 ['1921','上海茶楼与曲桥','纽约公共图书馆 · 明信片']
].map(([year,title,credit],i)=>({year,title,credit,src:'/archives/'+i+'.jpg',url:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(filenames[i])}))

export const archives:Record<typeof places[number][0],{where:string,items:RecordItem[],images:number[],context?:string}>={
 '上海市第十中学':{where:'永宁街 25 号',images:[],context:'校园和楼栋按现有底图绘制。门楼、球场、楼层和配色为示意，并非 2000 年实测。',items:[
  ['1956','转为公办','学校更名为上海市第十女子中学。',ten],
  ['1963','迁入永宁街','学校迁至永宁街 25 号。',ten]]},
 '敬业中学':{where:'蓬莱路 345 号',images:[],context:'校园、楼栋和球场参考现有底图，立面为示意。',items:[
  ['1748','敬业书院','学校的历史可以追溯到清代的敬业书院。','https://shhongse.fudan.edu.cn/info/1019/1456.htm'],
  ['现址','蓬莱路校址','学校地址为蓬莱路 345 号。',jingye]]},
 '上海文庙':{where:'文庙路 215 号',images:[],context:'按现有院界和建筑轮廓绘制，屋顶、牌坊及树木为示意。',items:[
  ['1855','迁建','上海文庙迁建至现址。',wenmiao],
  ['20 世纪末','书市','周末的书市吸引了许多淘书人。','https://k.sina.com.cn/article_6145283913_v16e49974902001qhpz.html']]},
 '南市区少年宫':{where:'文庙路 273 号 · 约址',images:[],context:'尚未核实当年的院界及出入口。',items:[
  ['早期','中华路','少年宫早期在中华路 629 号。',palace],
  ['迁址','文庙路','后来迁到文庙路 273 号。',palace]]},
 '福佑路第一小学':{where:'福佑路 144 号 · 安仁街以东',images:[],context:'依据校友记忆绘制。教学楼沿用后来的幼儿园楼址，外墙颜色、校门位置及操场尺寸为示意。',items:[
  ['原址','福佑路第一小学','福佑路旧改地块的街巷资料将 144 号记作福佑路第一小学。',district],
  ['2008','幼儿园迁入','这一年 8 月，永安路幼儿园迁入福佑路第一小学旧址。',fuyouSchool]]},
 '豫园':{where:'福佑路以南 · 安仁街以西',items:[
  ['1559','潘家造园','潘允端在自家住宅西侧开池、叠石，为父亲营造一座私家园林。',park],
  ['1760','商绅重修','当地商绅合资买下园子，陆续修建楼台、添置山石。',park],uprising,repair],images:[2,0,6],context:'图中亭桥位于今天的园门外。约 1921 年的照片仅为疑似豫园影像。'},
 '湖心亭':{where:'荷花池中 · 九曲桥畔',items:[
  ['明代','凫佚亭','潘允端在《豫园记》中写到池心小岛上的凫佚亭。那时这里还是私家园景。',lake],
  crossing,['1855','开门卖茶','青蓝布业售出亭子，新业主把它改作茶馆，取名也是轩。',lake],
  ['1905','池中倒影','这张着色影像从水面望向亭子，可以看到二楼的窗格与挑起的檐角。',photos[0].url,0],
  ['1921','茶楼明信片','纽约公共图书馆所藏明信片留下了茶楼与桥栏的近景。',photos[6].url,6]],images:[0,6,2]},
 '九曲桥':{where:'九曲桥广场至豫园南门',items:[crossing,
  ['1921','从桥边看亭','明信片里的木栏杆沿水面几次折转，桥上的行人可作为尺度参照。',photos[6].url,6],
  ['今天','通往园门','豫园游览指南把九曲桥下桥口作为寻找南门的地标。',garden]],images:[6,2,0]},
 '上海城隍庙':{where:'方浜中路北侧 · 安仁街西侧',items:[
  ['1871','县志里的庙宇','同治十年的《上海县志》收录了城隍庙图。它是图绘，不能作为精确测绘图使用。',photos[5].url,5],
  ['1936','庙前市井','沈善昌编的《邑庙风光》留下了当时庙前的影像。',photos[1].url,1],
  ['1994','恢复开放','城隍庙重新开放，修复委员会开始筹备庙观修缮。',history],
  ['2000','一期修复','一期修复工程基本结束，同年十一月举行住持升座仪式。',history],
  ['2006','二期修复','大殿前厢房的使用权归还，第二期修复完成。',temple],
  ['2015','前庭整修','收回前庭两侧厢房的使用权后，庙内开始新一轮修缮。',temple]],images:[1,5]},
 '上海老街':{where:'方浜中路 · 河南南路以东',items:[road,fair],images:[4,3],context:'两张影像用于了解当时的街市，不能据此认定是上海老街。'},
 '福佑旧里':{where:'安仁街以东 · 福佑路以南',items:[lanes,renew],images:[4,3],context:'老城厢与上海街景参照，未确认拍摄于福佑地块。'},
 '三穗堂':{where:'豫园南门内',items:[['1760','建堂','“三穗”寄托着五谷丰登的愿望。',halls],['清代','庆典与讲学','官府在堂内举行庆典，读书人也在这里聚会论学。',halls],repair],images:[2,0],context:'园区周边影像，非三穗堂实拍。'},
 '点春堂':{where:'豫园东北部',items:[uprising,['起义失败后','厅堂受损','豫园园史记载，点春堂和园中多处厅堂毁于战火。',park],repair],images:[2,6],context:'园区周边影像，非点春堂实拍。'},
 '豫园商城':{where:'旧校场路东侧 · 豫园西南',items:[['清同治年间','庙市兴起','围绕城隍庙形成的市场，是后来豫园商城的前身。',market],['1992','商城组建','豫园商场与多家商业、餐饮单位共同发起设立上海豫园旅游商城股份有限公司。',market],['1994','从庙殿迁到商楼','老庙黄金从城隍庙大殿迁入景容楼。',collection]],images:[1,6,4],context:'庙市周边旧影，不是现代商城建筑的照片。'},
 '沉香阁':{where:'沉香阁路 · 福佑路以南',items:[['1989','边修边开放','沉香阁逐步开放，修复工作参照明清建筑格局展开。',chx],['此后五年','修复山门','整修保留了山门原有的石柱和部分构件。',chx]],images:[4],context:'老城厢水岸参照，尚未收录沉香阁原址照片。'},
 '方浜中路':{where:'河南南路至安仁街一带',items:[road,fair],images:[1,4,3],context:'收录沿街城隍庙与城市环境参照，其余街景尚未定位到方浜中路。'},
 '万花楼':{where:'豫园北部 · 福佑路南侧',items:[['1843','重建楼阁','现存主体建筑重建于道光年间，曾用于祭祀和同业议事。',halls],['1950 年后','更名','楼阁改用今天的名字“万花楼”。',halls]],images:[2,0],context:'园区周边影像，非万花楼实拍。'},
 '安仁街':{where:'豫园与福佑旧里之间',items:[lanes,walk],images:[4,3],context:'上海旧街景参照，具体街巷未核定。'},
 '旧校场路':{where:'北起福佑路 · 南至方浜中路',items:[['明代','演武场','这一带曾有驻兵操练的校场，后来成为街名的由来。',school],['1911','筑路','清宣统三年筑成道路，沿用旧校场的地名。',school]],images:[1,4],context:'庙市及老城厢周边影像，非旧校场路原址实拍。'},
 '福佑路':{where:'豫园北侧 · 丽水路至安仁街',items:[lanes,walk],images:[4,3],context:'上海旧街景参照，不能确定拍摄于福佑路。'},
 '河南南路':{where:'上海老街西口 · 方浜中路交会处',items:[['1851','北段修筑','当时修筑的是人民路以北的老北门街一段，并非整条河南南路。',henan],['2000','南段辟通','中华路至陆家浜路段在这一年十月辟通。',henan]],images:[3,4],context:'上海旧街景参照，不能确定拍摄于河南南路。'}
}
