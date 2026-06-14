/** Normalize SQL case rows to English display values. */

import {
  legacyTypeMap,
  legacyDepartmentMap,
  legacyGenderMap,
  legacyDurationMap,
  symptomAliases
} from "./medical-knowledge.mjs";

const pinyinMap = {
  安: "an", 敖: "ao", 柏: "bai", 宝: "bao", 斌: "bin", 兵: "bing", 博: "bo", 彩: "cai", 蔡: "cai",
  灿: "can", 曹: "cao", 常: "chang", 超: "chao", 陈: "chen", 宸: "chen", 晨: "chen", 成: "cheng",
  川: "chuan", 春: "chun", 丛: "cong", 大: "da", 戴: "dai", 丹: "dan", 道: "dao", 德: "de",
  邸: "di", 丁: "ding", 东: "dong", 冬: "dong", 董: "dong", 窦: "dou", 杜: "du", 樊: "fan",
  范: "fan", 飞: "fei", 非: "fei", 峰: "feng", 锋: "feng", 冯: "feng", 凤: "feng", 奉: "feng",
  傅: "fu", 富: "fu", 改: "gai", 罡: "gang", 高: "gao", 根: "gen", 耿: "geng", 关: "guan",
  冠: "guan", 光: "guang", 广: "guang", 郭: "guo", 海: "hai", 汉: "han", 杭: "hang", 郝: "hao",
  浩: "hao", 皓: "hao", 何: "he", 和: "he", 恒: "heng", 红: "hong", 虹: "hong", 胡: "hu",
  花: "hua", 华: "hua", 化: "hua", 黄: "huang", 晖: "hui", 辉: "hui", 慧: "hui", 姬: "ji",
  纪: "ji", 冀: "ji", 佳: "jia", 嘉: "jia", 建: "jian", 健: "jian", 江: "jiang", 姜: "jiang",
  蒋: "jiang", 杰: "jie", 洁: "jie", 捷: "jie", 金: "jin", 锦: "jin", 京: "jing", 经: "jing",
  靖: "jing", 九: "jiu", 军: "jun", 君: "jun", 钧: "jun", 骏: "jun", 凯: "kai", 锴: "kai",
  孔: "kong", 兰: "lan", 雷: "lei", 磊: "lei", 黎: "li", 礼: "li", 李: "li", 历: "li",
  立: "li", 丽: "li", 利: "li", 俐: "li", 连: "lian", 良: "liang", 梁: "liang", 亮: "liang",
  林: "lin", 琳: "lin", 玲: "ling", 刘: "liu", 柳: "liu", 龙: "long", 卢: "lu", 鲁: "lu",
  陆: "lu", 禄: "lu", 路: "lu", 吕: "lv", 马: "ma", 毛: "mao", 梅: "mei", 民: "min",
  敏: "min", 明: "ming", 沫: "mo", 娜: "na", 男: "nan", 潘: "pan", 培: "pei", 裴: "pei",
  彭: "peng", 鹏: "peng", 平: "ping", 齐: "qi", 其: "qi", 琦: "qi", 琪: "qi", 强: "qiang",
  乔: "qiao", 钦: "qin", 勤: "qin", 庆: "qing", 秋: "qiu", 全: "quan", 权: "quan", 泉: "quan",
  任: "ren", 荣: "rong", 蓉: "rong", 茹: "ru", 儒: "ru", 瑞: "rui", 润: "run", 山: "shan",
  少: "shao", 申: "shen", 沈: "shen", 生: "sheng", 胜: "sheng", 盛: "sheng", 师: "shi",
  诗: "shi", 仕: "shi", 守: "shou", 蜀: "shu", 树: "shu", 双: "shuang", 司: "si", 松: "song",
  宋: "song", 苏: "su", 隋: "sui", 孙: "sun", 汤: "tang", 堂: "tang", 涛: "tao", 桃: "tao",
  天: "tian", 田: "tian", 婷: "ting", 挺: "ting", 土: "tu", 万: "wan", 汪: "wang", 王: "wang",
  维: "wei", 伟: "wei", 隗: "wei", 卫: "wei", 为: "wei", 魏: "wei", 文: "wen", 问: "wen",
  翁: "weng", 沃: "wo", 吴: "wu", 武: "wu", 西: "xi", 希: "xi", 溪: "xi", 席: "xi",
  夏: "xia", 宪: "xian", 祥: "xiang", 翔: "xiang", 向: "xiang", 小: "xiao", 晓: "xiao",
  肖: "xiao", 谢: "xie", 新: "xin", 鑫: "xin", 邢: "xing", 兴: "xing", 雄: "xiong",
  熊: "xiong", 修: "xiu", 秀: "xiu", 徐: "xu", 许: "xu", 旭: "xu", 薛: "xue", 雪: "xue",
  迅: "xun", 雅: "ya", 亚: "ya", 闫: "yan", 彦: "yan", 艳: "yan", 燕: "yan", 杨: "yang",
  洋: "yang", 耀: "yao", 野: "ye", 一: "yi", 祎: "yi", 怡: "yi", 翼: "yi", 尹: "yin",
  英: "ying", 颖: "ying", 永: "yong", 勇: "yong", 于: "yu", 余: "yu", 俞: "yu", 愚: "yu",
  榆: "yu", 予: "yu", 宇: "yu", 雨: "yu", 玉: "yu", 昱: "yu", 谕: "yu", 喻: "yu",
  毓: "yu", 元: "yuan", 岳: "yue", 云: "yun", 芸: "yun", 张: "zhang", 兆: "zhao",
  赵: "zhao", 照: "zhao", 哲: "zhe", 振: "zhen", 正: "zheng", 郑: "zheng", 政: "zheng",
  至: "zhi", 志: "zhi", 智: "zhi", 忠: "zhong", 钟: "zhong", 州: "zhou", 周: "zhou",
  洲: "zhou", 朱: "zhu", 自: "zi", 作: "zuo",
  北: "bei", 口: "kou", 央: "yang", 头: "tou", 复: "fu", 旦: "dan", 医: "yi", 学: "xue",
  院: "yuan", 人: "ren", 民: "min", 科: "ke", 属: "shu", 省: "sheng", 市: "shi", 县: "xian",
  区: "qu", 旗: "qi", 蒙: "meng", 古: "gu", 族: "zu", 治: "zhi", 公: "gong", 共: "gong",
  临: "lin", 床: "chuang", 疗: "liao", 中: "zhong", 心: "xin", 第: "di", 三: "san", 二: "er",
  四: "si", 五: "wu", 七: "qi", 八: "ba", 十: "shi", 零: "ling", 〇: "ling", 附: "fu",
  战: "zhan", 部: "bu", 队: "dui", 总: "zong", 传: "chuan", 统: "tong", 方: "fang",
  针: "zhen", 灸: "jiu", 病: "bing", 理: "li", 成: "cheng", 形: "xing", 外: "wai",
  整: "zheng", 创: "chuang", 伤: "shang", 风: "feng", 湿: "shi", 妇: "fu", 骨: "gu",
  脊: "ji", 柱: "zhu", 关: "guan", 节: "jie", 专: "zhuan", 呼: "hu", 吸: "xi", 危: "wei",
  重: "zhong", 症: "zheng", 急: "ji", 诊: "zhen", 神: "shen", 内: "nei", 皮: "pi",
  肤: "fu", 影: "ying", 像: "xiang", 运: "yun", 动: "dong", 药: "yao", 交: "jiao",
  通: "tong", 首: "shou", 都: "du", 脑: "nao", 童: "tong", 精: "jing", 卫: "wei",
  生: "sheng", 肿: "zhong", 瘤: "liu", 友: "you", 协: "xie", 阜: "fu", 桥: "qiao",
  鼓: "gu", 楼: "lou", 回: "hui", 观: "guan", 积: "ji", 水: "shui", 潭: "tan",
  宣: "xuan", 好: "hao", 齐: "qi", 立: "li", 佑: "you", 幼: "you", 保: "bao",
  健: "jian", 钢: "gang", 管: "guan", 钮: "niu", 南: "nan", 蕲: "qi", 津: "jin",
  谊: "yi", 朝: "chao", 阳: "yang", 苑: "yuan", 掖: "ye", 核: "he", 工: "gong",
  业: "ye", 六: "liu", 小: "xiao", 时: "shi"
};

const allergyMap = {
  无: "None",
  否认: "Denied",
  暂无信息: "No allergy information",
  忘记了: "Unknown allergy history",
  青霉素: "Penicillin",
  青霉素过敏: "Penicillin allergy",
  对青霉素过敏: "Penicillin allergy",
  青霉素头孢类: "Penicillin and cephalosporins",
  先锋青霉素: "Cephalosporin and penicillin",
  头孢: "Cephalosporin",
  头孢和青霉素: "Cephalosporin and penicillin",
  磺胺: "Sulfa drugs",
  磺胺类药过敏: "Sulfa drug allergy",
  海鲜: "Seafood",
  花粉: "Pollen",
  蒿类花粉过敏: "Artemisia pollen allergy",
  抗生素过敏史: "Antibiotic allergy history",
  庆大霉素: "Gentamicin",
  甲硝唑: "Metronidazole",
  参麦注射液: "Shenmai Injection",
  曾经用双黄连过敏: "Previous Shuanghuanglian allergy",
  但现在可以吃阿莫西林: "Can take amoxicillin now"
};

const departmentMap = {
  ...legacyDepartmentMap,
  "北京爱育华医院 微创脊柱中心": "Aiyuhua Hospital Minimally Invasive Spine Center",
  "病理科": "Pathology",
  "成形外科(整形外科)": "Plastic and Reconstructive Surgery",
  "创伤骨科": "Trauma Orthopedics",
  "风湿病科": "Rheumatology",
  "骨1科(脊柱外科)": "Orthopedics 1 (Spine Surgery)",
  "骨科-创伤外科": "Orthopedics - Trauma Surgery",
  "骨科-脊柱外科": "Orthopedics - Spine Surgery",
  "骨科二病区（脊柱骨科）": "Orthopedics Ward 2 (Spine Orthopedics)",
  "骨三科（脊柱一科）": "Orthopedics 3 (Spine Unit 1)",
  "骨伤科": "Bone and Trauma TCM",
  "骨外科": "Orthopedic Surgery",
  "关节与骨病专科": "Joint and Bone Disease Specialty",
  "呼吸与危重症医学科": "Pulmonary and Critical Care Medicine",
  "脊柱骨科": "Spine Orthopedics",
  "脊柱脊髓神经功能重建科": "Spine and Spinal Cord Neurorehabilitation",
  "精神大科": "General Psychiatry",
  "精神心理科": "Psychiatry and Psychology",
  "精神心理卫生科": "Psychiatry and Mental Health",
  "口腔科": "Stomatology",
  "临床心理科": "Clinical Psychology",
  "内镜诊疗中心": "Endoscopy Diagnosis and Treatment Center",
  "内镜中心": "Endoscopy Center",
  "普外科": "General Surgery",
  "全科": "General Practice",
  "全科医学科": "General Practice Medicine",
  "神经外科": "Neurosurgery",
  "肾病内科": "Nephrology",
  "生殖医学中心": "Reproductive Medicine Center",
  "手外科": "Hand Surgery",
  "双相障碍": "Bipolar Disorder Clinic",
  "疼痛睡眠中心": "Pain and Sleep Center",
  "疼痛医学中心": "Pain Medicine Center",
  "胃肠外科": "Gastrointestinal Surgery",
  "胃外科": "Gastric Surgery",
  "线上诊疗科": "Online Consultation Department",
  "消化科": "Gastroenterology",
  "消化科（脾胃病科）": "Gastroenterology (Spleen and Stomach)",
  "小儿骨科": "Pediatric Orthopedics",
  "心境障碍科": "Mood Disorders",
  "心理精神科": "Psychology and Psychiatry",
  "心理卫生中心": "Mental Health Center",
  "心理咨询科": "Psychological Counseling",
  "心身科": "Psychosomatic Medicine",
  "心身医学科": "Psychosomatic Medicine",
  "性病艾滋病临床诊疗中心": "STD and AIDS Clinical Center",
  "医学心理科": "Medical Psychology",
  "医学影像科": "Medical Imaging",
  "运动医学科": "Sports Medicine",
  "针灸科": "Acupuncture",
  "中医伤科": "TCM Traumatology"
};

const durationMap = {
  ...legacyDurationMap,
  "半年": "6 months",
  "半个月": "Half a month",
  "半月余": "Over half a month",
  "近一个月": "Nearly 1 month",
  "两年": "2 years",
  "七年多": "Over 7 years",
  "三个月": "3 months",
  "三年": "3 years",
  "三四年": "3 to 4 years",
  "四个月": "4 months",
  "四天": "4 days",
  "五天": "5 days",
  "数年": "Several years",
  "一周": "1 week",
  "一周余": "Over 1 week",
  "一月余": "Over 1 month",
  "一年余": "Over 1 year",
  "术后三月余": "Over 3 months after surgery",
  "术后一月余": "Over 1 month after surgery",
  "2020年9月至今": "Since September 2020",
  "6年。": "6 years",
  "10+年": "Over 10 years",
  "10多年": "Over 10 years",
  "20多天": "Over 20 days",
  "2个月-": "2 months"
};

const exactHospitalMap = {
  "西京医院": "Xijing Hospital",
  "北京医院": "Beijing Hospital",
  "南京鼓楼医院": "Nanjing Drum Tower Hospital",
  "北京博爱医院": "Beijing Boai Hospital",
  "北京回龙观医院": "Beijing Huilongguan Hospital",
  "北京积水潭医院": "Beijing Jishuitan Hospital",
  "安徽水建医院": "Anhui Shuijian Hospital",
  "南京脑科医院": "Nanjing Brain Hospital",
  "南方医科大学南方医院": "Southern Medical University Nanfang Hospital",
  "蕲春县人民医院": "Qichun County People's Hospital",
  "天津市天津医院": "Tianjin Hospital",
  "首都医科大学附属北京儿童医院保定医院": "Beijing Children's Hospital Baoding Hospital, Capital Medical University",
  "首都医科大学附属北京友谊医院": "Beijing Friendship Hospital, Capital Medical University",
  "首都医科大学附属北京朝阳医院": "Beijing Chaoyang Hospital, Capital Medical University",
  "中国中医科学院西苑医院": "Xiyuan Hospital, China Academy of Chinese Medical Sciences",
  "河西学院附属张掖人民医院": "Hexi University Affiliated Zhangye People's Hospital",
  "陕西省核工业二一五医院": "Shaanxi Nuclear Industry 215 Hospital",
  "北京大学第六医院": "Peking University Sixth Hospital",
  "医生集团-北京": "Beijing Doctor Group",
  "医生集团-福建": "Fujian Doctor Group",
  "医生集团-广东": "Guangdong Doctor Group",
  "东部战区总医院": "Eastern Theater Command General Hospital",
  "中国人民解放军南部战区总医院": "PLA Southern Theater Command General Hospital",
  "中国人民解放军总医院第一医学中心": "Chinese PLA General Hospital First Medical Center",
  "战略支援部队特色医学中心": "Strategic Support Force Specialty Medical Center",
  "联勤保障部队第九〇六医院": "Joint Logistic Support Force 906th Hospital",
  "陆军八十二集团军医院": "82nd Group Army Hospital",
  "中国医学科学院北京协和医院": "Peking Union Medical College Hospital",
  "中国医学科学院阜外医院": "Fuwai Hospital, Chinese Academy of Medical Sciences",
  "中日友好医院": "China-Japan Friendship Hospital"
};

const hospitalPhrases = [
  ["巴音郭楞蒙古自治州", "Bayingolin Mongol Autonomous Prefecture "],
  ["西双版纳傣族自治州", "Xishuangbanna Dai Autonomous Prefecture "],
  ["成都市", "Chengdu "],
  ["沧州市", "Cangzhou "],
  ["定西市", "Dingxi "],
  ["福州市", "Fuzhou "],
  ["抚州市", "Fuzhou "],
  ["赣州市", "Ganzhou "],
  ["广州市", "Guangzhou "],
  ["汉中市", "Hanzhong "],
  ["杭州市", "Hangzhou "],
  ["合肥市", "Hefei "],
  ["菏泽市", "Heze "],
  ["鹤壁市", "Hebi "],
  ["湖州市", "Huzhou "],
  ["惠州市", "Huizhou "],
  ["济宁市", "Jining "],
  ["佳木斯市", "Jiamusi "],
  ["锦州市", "Jinzhou "],
  ["九江市", "Jiujiang "],
  ["兰州市", "Lanzhou "],
  ["临清市", "Linqing "],
  ["临沂市", "Linyi "],
  ["六安市", "Lu'an "],
  ["马鞍山市", "Ma'anshan "],
  ["南京市", "Nanjing "],
  ["南宁市", "Nanning "],
  ["南阳市", "Nanyang "],
  ["宁波", "Ningbo "],
  ["青岛", "Qingdao "],
  ["三明市", "Sanming "],
  ["厦门市", "Xiamen "],
  ["上海市", "Shanghai "],
  ["苏州市", "Suzhou "],
  ["泰兴市", "Taixing "],
  ["唐山市", "Tangshan "],
  ["天津市", "Tianjin "],
  ["芜湖市", "Wuhu "],
  ["武汉市", "Wuhan "],
  ["西安市", "Xi'an "],
  ["阳江市", "Yangjiang "],
  ["镇江市", "Zhenjiang "],
  ["郑州", "Zhengzhou "],
  ["株洲市", "Zhuzhou "],
  ["安徽", "Anhui "],
  ["北京", "Beijing "],
  ["广东省", "Guangdong "],
  ["河北", "Hebei "],
  ["河南", "Henan "],
  ["湖南省", "Hunan "],
  ["江苏省", "Jiangsu "],
  ["江西省", "Jiangxi "],
  ["山东省", "Shandong "],
  ["山西省", "Shanxi "],
  ["陕西省", "Shaanxi "],
  ["四川", "Sichuan "],
  ["云南", "Yunnan "],
  ["浙江省", "Zhejiang "],
  ["上海交通大学医学院", "Shanghai Jiao Tong University School of Medicine"],
  ["中国医学科学院", "Chinese Academy of Medical Sciences"],
  ["中国中医科学院", "China Academy of Chinese Medical Sciences"],
  ["中国人民解放军", "Chinese PLA"],
  ["首都医科大学", "Capital Medical University"],
  ["广州医科大学", "Guangzhou Medical University"],
  ["浙江大学医学院", "Zhejiang University School of Medicine"],
  ["海军军医大学", "Naval Medical University"],
  ["陆军军医大学", "Army Medical University"],
  ["山东第一医科大学", "Shandong First Medical University"],
  ["河北医科大学", "Hebei Medical University"],
  ["河南中医药大学", "Henan University of Chinese Medicine"],
  ["北京大学", "Peking University"],
  ["复旦大学", "Fudan University"],
  ["四川大学", "Sichuan University"],
  ["苏州大学", "Soochow University"],
  ["武汉大学", "Wuhan University"],
  ["中山大学", "Sun Yat-sen University"],
  ["中国医科大学", "China Medical University"],
  ["南昌大学", "Nanchang University"],
  ["南方医科大学", "Southern Medical University"],
  ["河北北方学院", "Hebei North University"],
  ["河西学院", "Hexi University"],
  ["宁波大学", "Ningbo University"],
  ["青岛大学", "Qingdao University"],
  ["山东大学", "Shandong University"],
  ["云南大学", "Yunnan University"],
  ["锦州医科大学", "Jinzhou Medical University"],
  ["天津医科大学", "Tianjin Medical University"],
  ["西安交通大学", "Xi'an Jiaotong University"],
  ["西安医学院", "Xi'an Medical University"],
  ["大学医学院", "University School of Medicine"],
  ["医科大学", "Medical University"],
  ["中医药大学", "University of Chinese Medicine"],
  ["大学附属", "University Affiliated "],
  ["附属第九人民医院", "Affiliated Ninth People's Hospital"],
  ["附属第三医院", "Third Affiliated Hospital"],
  ["附属第二医院", "Second Affiliated Hospital"],
  ["附属第一医院", "First Affiliated Hospital"],
  ["附属盛京医院", "Shengjing Hospital"],
  ["附属新华医院", "Xinhua Hospital"],
  ["附属仁济医院", "Renji Hospital"],
  ["附属中山医院", "Zhongshan Hospital"],
  ["附属华山医院", "Huashan Hospital"],
  ["附属南方医院", "Nanfang Hospital"],
  ["附属", "Affiliated "],
  ["大学齐鲁医院", "University Qilu Hospital"],
  ["第九人民医院", "Ninth People's Hospital"],
  ["第七人民医院", "Seventh People's Hospital"],
  ["第六人民医院", "Sixth People's Hospital"],
  ["第五人民医院", "Fifth People's Hospital"],
  ["第四人民医院", "Fourth People's Hospital"],
  ["第三医院", "Third Hospital"],
  ["第二人民医院", "Second People's Hospital"],
  ["第一人民医院", "First People's Hospital"],
  ["第一医院", "First Hospital"],
  ["第二医院", "Second Hospital"],
  ["第三医院", "Third Hospital"],
  ["公共卫生临床医疗中心", "Public Health Clinical Medical Center"],
  ["精神卫生中心", "Mental Health Center"],
  ["精神病医院", "Psychiatric Hospital"],
  ["妇幼保健院", "Maternal and Child Health Hospital"],
  ["中医伤科医院", "TCM Trauma Hospital"],
  ["中医医院", "Traditional Chinese Medicine Hospital"],
  ["中医院", "Traditional Chinese Medicine Hospital"],
  ["儿童医院", "Children's Hospital"],
  ["脑科医院", "Brain Hospital"],
  ["肿瘤医院", "Cancer Hospital"],
  ["人民医院", "People's Hospital"],
  ["中心医院", "Central Hospital"],
  ["卫生院", "Community Health Center"],
  ["诊所", "Clinic"],
  ["医学中心", "Medical Center"],
  ["医院", "Hospital"],
  ["（东院）", "(East Branch)"],
  ["（南院）", "(South Branch)"],
  ["（北部）", "(North Branch)"],
  ["（南部）", "(South Branch)"],
  ["粤东医院", "Eastern Guangdong Hospital"],
  ["张掖人民", "Zhangye People's"],
  ["临安区", "Lin'an District"],
  ["阳东区", "Yangdong District"],
  ["仙岳", "Xianyue"],
  ["安定", "Anding"]
];

const contentPhrases = [
  ...Object.entries(legacyTypeMap),
  ...symptomAliases,
  ["血压偏高", "elevated blood pressure"],
  ["血压高", "high blood pressure"],
  ["胸闷", "chest tightness"],
  ["胸痛", "chest pain"],
  ["头痛", "headache"],
  ["头晕", "dizziness"],
  ["腹痛", "abdominal pain"],
  ["发热", "fever"],
  ["咳嗽", "cough"],
  ["乏力", "fatigue"],
  ["恶心", "nausea"],
  ["呕吐", "vomiting"],
  ["腹泻", "diarrhea"],
  ["尿频", "frequent urination"],
  ["尿痛", "painful urination"],
  ["患者", "patient"],
  ["主诉", "chief complaint"],
  ["现病史", "present illness"],
  ["既往史", "past history"],
  ["天", " days"],
  ["周", " weeks"],
  ["月", " months"],
  ["年", " years"]
];

function hasChinese(text) {
  return /[\u4e00-\u9fff]/.test(String(text || ""));
}

function mapExact(value, map) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (map[text]) return map[text];
  return text;
}

function translateLoose(text, phraseList) {
  let out = String(text || "").trim();
  if (!out || !hasChinese(out)) return out;
  [...phraseList].sort((a, b) => String(b[0]).length - String(a[0]).length).forEach(([from, to]) => {
    if (out.includes(from)) out = out.split(from).join(to);
  });
  return cleanupEnglish(out);
}

function titleWord(text) {
  return text ? text[0].toUpperCase() + text.slice(1) : text;
}

function romanizeChinese(text) {
  return String(text || "").replace(/[\u4e00-\u9fff]+/g, (segment) =>
    segment
      .split("")
      .map((char) => pinyinMap[char] || `u${char.charCodeAt(0).toString(16)}`)
      .map(titleWord)
      .join(" ")
  );
}

function cleanupEnglish(text) {
  return String(text || "")
    .replace(/[，、]/g, ", ")
    .replace(/[。]/g, ". ")
    .replace(/[；]/g, "; ")
    .replace(/[：]/g, ": ")
    .replace(/[（]/g, " (")
    .replace(/[）]/g, ") ")
    .replace(/[【［]/g, " [")
    .replace(/[】］]/g, "] ")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:)])/g, "$1")
    .replace(/([([])\s+/g, "$1")
    .trim();
}

function ensureEnglish(text, fallback = "Unknown") {
  const raw = cleanupEnglish(text || fallback);
  if (!hasChinese(raw)) return raw;
  return cleanupEnglish(romanizeChinese(raw));
}

function translateDepartment(value) {
  const raw = String(value || "").trim();
  if (!raw) return "Unknown Department";
  const exact = mapExact(raw, departmentMap);
  if (exact !== raw || !hasChinese(exact)) return ensureEnglish(exact, "Unknown Department");
  const loose = translateLoose(raw, [
    ...Object.entries(departmentMap),
    ["科", "Department"],
    ["中心", "Center"],
    ["门诊", "Clinic"]
  ]);
  return ensureEnglish(loose, "Unknown Department");
}

function translateDuration(value) {
  const raw = String(value || "").trim();
  if (!raw) return "None";
  const exact = mapExact(raw, durationMap);
  if (exact !== raw || !hasChinese(exact)) return ensureEnglish(exact, "None");
  const numeric = raw
    .replace(/(\d+)\s*天/g, "$1 days")
    .replace(/(\d+)\s*日/g, "$1 days")
    .replace(/(\d+)\s*周/g, "$1 weeks")
    .replace(/(\d+)\s*小时/g, "$1 hours")
    .replace(/(\d+)\s*个月/g, "$1 months")
    .replace(/(\d+)\s*月/g, "$1 months")
    .replace(/(\d+)\s*年/g, "$1 years")
    .replace(/余/g, " plus")
    .replace(/多/g, " plus")
    .replace(/至今/g, " to present");
  return ensureEnglish(numeric, "None");
}

function translateDoctor(name) {
  const raw = String(name || "").trim();
  if (!raw) return "Unknown Doctor";
  if (!hasChinese(raw)) return raw.startsWith("Dr.") ? raw : `Dr. ${raw}`;
  let text = raw.replace(/医师|医生|主任|教授/g, " ").replace(/\s+/g, " ").trim();
  text = translateLoose(text, [["未知", "Unknown"]]);
  if (!hasChinese(text)) return text.startsWith("Dr.") ? text : `Dr. ${text}`;
  return `Dr. ${romanizeChinese(text)}`;
}

function translateHospital(name) {
  const raw = String(name || "").trim();
  if (!raw) return "Unknown Hospital";
  if (!hasChinese(raw)) return raw;
  if (exactHospitalMap[raw]) return exactHospitalMap[raw];
  return ensureEnglish(translateLoose(raw, hospitalPhrases), "Unknown Hospital");
}

function translateContent(text, type, department) {
  const raw = String(text || "").trim();
  const summary = `${type || "Unknown disease"} consultation sample for ${department || "a medical department"}.`;
  if (!raw) return summary;
  if (!hasChinese(raw)) return cleanupEnglish(raw);
  let out = translateLoose(raw, contentPhrases);
  if (hasChinese(out)) {
    return summary;
  }
  return cleanupEnglish(out);
}

function translateAllergy(value) {
  const raw = String(value || "").trim();
  if (!raw || raw === "无") return "None";
  if (!hasChinese(raw)) return raw;
  return ensureEnglish(translateLoose(raw, Object.entries(allergyMap)), "None");
}

export function toEnglishCase(record) {
  const type = mapExact(record.type, legacyTypeMap) || record.type || "Unknown Disease";
  const department = translateDepartment(record.department);
  const gender = mapExact(record.gender, legacyGenderMap) || record.gender || "Unknown";
  const illDuration = translateDuration(record.illDuration);
  const englishType = ensureEnglish(hasChinese(type) ? translateLoose(type, Object.entries(legacyTypeMap)) : type, "Unknown Disease");

  return {
    ...record,
    type: englishType,
    department,
    gender: ensureEnglish(hasChinese(gender) ? mapExact(gender, legacyGenderMap) || gender : gender, "Unknown"),
    illDuration,
    content: translateContent(record.content, englishType, department),
    docName: translateDoctor(record.docName),
    docHospital: translateHospital(record.docHospital),
    allergy: translateAllergy(record.allergy)
  };
}
