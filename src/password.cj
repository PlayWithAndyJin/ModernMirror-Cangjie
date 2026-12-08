// 密码强度校验, 黑名单只保存哈希。

package modernmirror

import std.collection.*

let PASSWORD_MIN_LENGTH: Int64 = 12
let PASSWORD_MAX_LENGTH: Int64 = 128

let PASSWORD_BLOCKED_HASHES = [
    "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8", "8f0e2f76e22b43e2855189877e7dc1e1e7d98c226c95db247cd1d547928334a9", "0d6be69b264717f2dd33652e212b173104b4a647b7c11ae72e9885f11cd312fb", "d74ff0ee8da3b9806b18c877dbf29bbde50b5bd8e4dad7a3a725000feb82e8f1", "33c5ebbb01d608c254b3b12413bdb03e46c12797e591770ccf20f5e2819929b2", "0b14d501a594442a01c6859541bcb3e8164d183d32937b851835442f69d5c94e",
    "ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f", "9b8769a4a742959a2d0298c36fb70623f2dfacda8436237df08d8dfd5b37374c", "2bb80d537b1da3e38bd30361aa855686bde0eacd7162fef6a25fe97bf527a25b", "fcf730b6d95236ecd3c9fc2d92d7b6b2bb061514961aec041d6c7a7192f592e4", "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918", "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9",
    "4194d1706ed1f408d5e02d672777019f4d5385c766a8c6ca8acba3167d36a7b9", "4813494d137e1631bba301d5acab6e7bb7aa74ce1185d456565ef51d737677b2", "ce5ca673d13b36118d54a7cf13aeb0ca012383bf771e713421b4d1fd841f539a", "84983c60f7daadc1cb8698621f802c0d9f9a3c3c295c810748fb048115c186ec", "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08", "cf80cd8aed482d5d1527d7dc72fceff84e6326592848447d2dc0b0e87dfc9a90",
    "ecd71870d1963316a97e3ac3408c9835ad8cf0f3c1bc703527c30265534f75ae", "2a97516c354b68848cdbd8f54a226a0a55b21ed138e207ad6c5cbb9c00aa5aea", "a6864eb339b0e1f6e00d75293a8840abf069a2c0fe82e6e53af6ac099793c1d5", "37a8eec1ce19687d132fe29051dca629d164e2c4958ba141d5f4133a33f0688f", "057ba03d6c44104863dc7361fe4578965d1887360f90a0895882e58a6248fc86", "00810cf8b94d6fcb9c5de484d3bec4187620b3e2876e59aab90d852fe0f18fb6",
    "1c8bfe8f801d79745c4631d09fff36c82aa37fc4cce4fc946683d7b336b63032", "280d44ab1e9f79b5cce2dd4f58f5fe91f0fbacdac9f7447dffc318ceb79f2d02", "fcc3a23fc7232cc89c7cb0f23d8774fefb73d7dc2ab22e6a1b6b8b202b4dcc91", "a68349561396ec264a350847024a4521d00beaa3358660c2709a80f31c7acdd0", "65e84be33532fb784c48129675f9eff3a682b27168c0ea744b2cf58ee02337c5", "9a900403ac313ba27a1bc81f0932652b8020dac92c234d98fa0b06bf0040ecfd",
    "daaad6e5604e8e17bd9f108d91e26afe6281dac8fda0091040a7a6d7bd9b43b5", "8588310a98676af6e22563c1559e1ae20f85950792bdcd0c8f334867c54581cd", "5c80565db6f29da0b01aa12522c37b32f121cbe47a861ef7f006cb22922dffa1", "e8f56862d74ef5599af4eeca73924bfa44a6773a497af0c29c48e18729ba6ff0", "1df1854015e31ca286d015345eaff29a6c6073f70984a3a746823d4cac16b075", "88b1cca59060320e5e5662a7da636884eb7580f4dc7e22cfb6f88b8f99045a71",
    "80d41c54a8ce6d26ae0bdd509db6b187140cae39b4b771269a0d006b0620e2d2", "059a00192592d5444bc0caad7203f98b506332e2cf7abb35d684ea9bf7c18f08", "72ab994fa2eb426c051ef59cad617750bfe06d7cf6311285ff79c19c32afd236", "1305485a712608fdc4d2fd1780c72919f2f54cf288525814bff7120737f6ddad", "fbfb386efea67e816f2dda0a8c94a98eb203757aebb3f55f183755a192d44467", "18138372fad4b94533cd4881f03dc6c69296dd897234e0cee83f727e2e6b1f63",
    "54d5cb2d332dbdb4850293caae4559ce88b65163f1ea5d4e4b3ac49d772ded14", "0d81684688d4057da4d9f6df64b28154b68afc2f1946a756302613c92fdd4986", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", "88d4266fd4e6338d13b845fcf289579d209c897823b9217da3e161936f031589", "bef57ec7f53a6d40beb640a780a639c83bc29ac8a9816f1fc6c5c6dcd93c4721", "7d1a54127b222502f5b79b5fb0803061152a44f92b37e23c6527baf665d4da9a",
    "6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090", "a03c32fcd351cba2d9738622b083bed022ef07793bd92b59faea0207653f371d", "20f645c703944a0027acf6fad92ec465247842450605c5406b50676ff0dcd5ea", "094dacfa4ae26448b7e7fdb6bf45b639ea9c9de2f942aa42310305f0657f9c61", "dd130a849d7b29e5541b05d2f7f86a4acd4f1ec598c1c9438783f56bc4f0ff80", "e4ad93ca07acb8d908a3aa41e920ea4f4ef4f26e7f86cf8291c5db289780a5ae",
    "69f5b43fa4a7ec67cc1e0aac24cc739f1273dbe1579d6f6439ed78405a15326d", "f85b43067a280d4cc40f89cb78d8efff6e908727bc3cb43a9ae72b400d2eecc5", "686f746a95b6f836d7d70567c302c3f9ebb5ee0def3d1220ee9d4e9f34f5e131", "f95fc9d255314deebeb3e3be8c7a926caa4e2415c6372befaa8fd6f069b7c4a3", "c13e7fab3dc66f9813e56218d0d09cb2c836b217138b9c6ef53f5ee2e080dc6d", "01a0c66b545feefcff11bd34a5eb16d8c3b79c80d77b6e24de3def79970d6c31",
    "a55e2e3846a51f6ad0abfdfbdea2ba0e5e0c76b5ccfa8a920895fedeae89a8b6", "04e77bf8f95cb3e1a36a59d1e93857c411930db646b46c218a0352e432023cf2", "a941a4c4fd0c01cddef61b8be963bf4c1e2b0811c037ce3f1835fddf6ef6c223", "c06b0cfe0cc5e900c57784484094331f095bf441995c3c31ea6c75691c786c35", "519ba91a5a5b4afb9dc66f8805ce8c442b6576316c19c6896af2fa9bda6aff71", "000c285457fc971f862a79b786476c78812c8897063c6fa9c045f579a3b2d63f",
    "a9c43be948c5cabd56ef2bacffb77cdaa5eec49dd5eb0cc4129cf3eda5f0e74c", "fc613b4dfd6736a7bd268c8a0e74ed0d1c04a959f59dd74ef2874983fd443fc9", "0bb09d80600eec3eb9d7793a6f859bedde2a2d83899b70bd78e961ed674b32f4", "73cd1b16c4fb83061ad18a0b29b9643a68d4640075a466dc9e51682f84a847f5", "1532e76dbe9d43d0dea98c331ca5ae8a65c5e8e8b99d3e2a42ae989356f6242a", "c9344c5f1079f7ce9b007e604829f7e8e4516e9132e098ebd58e2cc7f2a5fd4c",
    "74fca0325b5fdb3a34badb40a2581cfbd5344187e8d3432952a5abc0929c1246", "eaa2bded32cc585d3f37c5319abe8890ad28a697ed66d5823f10536cc9c0fdb9", "6e00cd562cc2d88e238dfb81d9439de7ec843ee9d0c9879d549cb1436786f975", "aa97302150fce811425cd84537028a5afbe37e3f1362ad45a51d467e17afdc9c", "3b0fe0d342e9fa16a5c68dbba33f2e63c024f72a9d4c1ce1028570101d5229ff", "85738f8f9a7f1b04b5329c590ebcb9e425925c6d0984089c43a022de4f19c281",
    "203b70b5ae883932161bbd0bded9357e763e63afce98b16230be33f0b94c2cc5", "34550715062af006ac4fab288de67ecb44793c3a05c475227241535f6ef7a81b", "9ce8db922a8f4a7abd859adee70bd8b7a63321265487da54cf4bed6a69eb3e1b", "e1fc45f7880e0505ff0b6a079b9af149f225e260f59b1d20225357a8cce8ffd8", "b9dd960c1753459a78115d3cb845a57d924b6877e805b08bd01086ccdf34433c", "4138cfbc5d36f31e8ae09ef4044bb88c0c9c6f289a6a1c27b335a99d1d8dc86f",
    "d38681074467c0bc147b17a9a12b9efa8cc10bcf545f5b0bccccf5a93c4a2b79", "4007d46292298e83da10d0763d95d5139fe0c157148d0587aa912170414ccba6", "bd3dae5fb91f88a4f0978222dfd58f59a124257cb081486387cbae9df11fb879", "d979885447a413abb6d606a5d0f45c3b7809e6fde2c83f0df3426f1fc9bfed97", "fc52fabe94c0e037d2df4498e87481a6438960c9f73d517584a7a5c564535ac4", "68be7550846ecd878947b4eb0ac13d3cca3cf6c4940c94d90163e0a15e947203",
    "e9a63a4eb15738ae85cd416221c8fcc4ccc0018fac91335b42eaa016c76e87f9", "cbeaff314ef5ad032caa60ee2e8d8144ae52a8572c7d6f75631f3bd4080a7b16", "dbc4a04327176e6577b4da46df04564150053960eba5d89587dad1f76a818d80", "49eff747f7b66f70133bfe00aa8ac2d6b0fbee5be80e52537b0163f147d20418", "a92f6bdb75789bccc118adfcf704029aa58063c604bab4fcdd9cd126ef9b69af", "37bfdcb4c50793a6286fa0efe07b9e6bba8605b2c32e329fb9f71f225545f027",
    "09c587fb282c3423f0867eb10c37a6fd4e3a157865efbf7bccfd51621e9940c1", "b8510932dad3ddf0fc34661a0caf6674e5c0d672e3930c6a736424d4df0e8016", "917ebb3396b2ff2e27b75e3fe421b1edc07b998f74350472f3abc5c6620a68db", "9c15e816069946fbd20bed0935dd9d8e34d64034d657a2b852f8b66ad91af5b6", "8360632a2b41498c6f979a15aced6655a2857f259533e77106228c683c4ab5af", "fa2115f8d576a6ab722956697fc759c31d1cd6b93c8336bfebf73ed5cba2ff49",
    "c7c1319276e936c8d64f1d5ed80cd8a0cf54e6dea7b0125533eb4163e03a2c11", "56fe43f748e258de06b4955e2b8978bbc1c28ff9ba53917387d6dca8fb920018", "03a8f0dd8edb33781a836ac497800b5f9c5c47c2ddbfd0f89581140589725a85", "6089854c94ca5454b76be6752c562901a985f64c9a946f62976aeab593b83161", "e0b40776703d9edb4a79819475de9371c533789fa0bc1b9d4d8b525f6c631bb6", "13b1f7ec5beaefc781e43a3b344371cd49923a8a05edd71844b92f56f6a08d38",
    "5d2d3ceb7abe552344276d47d36a8175b7aeb250a9bf0bf00e850cd23ecf2e43", "a0561fd649cdb6baa784055f051bad796ea0afef17fca38219549deeba4e8c1a", "428821350e9691491f616b754cd8315fb86d797ab35d843479e732ef90665324", "00270cf63f93c307e7e9d2cc7e639fa50aca58eeb64be3266a798c9c19535219", "8f27f432fcbaa4b5180a1cc7a8fa166a93cda3c1bce6f19922dd519d02f4bb39", "6382deaf1f5dc6e792b76db4a4a7bf2ba468884e000b25e7928e621e27fb23cb",
    "a01edad91c00abe7be5b72b5e36bf4ce3c6f26e8bce3340eba365642813ab8b6", "f02c96357481972443a2eb6d2861c803fa7790fb7d0225b2f54b6beba964f4ad", "308738b8195da46d65c96f4ee3909032e27c818d8a079bccb5a1ef62e8daaa45", "ed45d626b07112a8a501d9672f3b92796a6754b8d8d9cb4c617fec9774889220", "aae5be5f6474904b686f639e0fcfd2be440121cd889fa381a94b71750758345e", "8cbbcf29d9cef89675c5f5c1dcfe827d0570416a5aaba30dd0de159661ad905b",
    "08ddff4ebe39249a9208cd305b7d14091b1ebabef6adfa897cc34675fa0e0848", "e83664255c6963e962bb20f9fcfaad1b570ddf5da69f5444ed37e5260f3ef689", "30c5461fc27b84f1f1ad0a83162a26882b22d11cdfa45978dd21c810056e8d0e", "622a494d3ea8c7ba2fed4f37909f14d9b50ab412322de39be62c8d6c2418bfca", "defae04158b9c17d7b4a5f7bd72bd712dc1d10b0ddc1fbcc07bb76bb1d27b75f", "f72f3302519ee6484f54a7cbbbdf07e3f92543545a3d3174ee909b23807fdc1f",
    "a95d96c9ed0ffb6d1afa4f3525f748f037da05d06c97dc4d3d68b38b244a4285", "6362a966d9f2a89d2987b389f2478988baea915398a188cd30347846db3ec97b", "047364b9be67f665eca384b8061d688b8642a8b47b3de35c22a012ed6fe69242", "a89151ba4b5ac0f22e96b71b963db927791d3808f5175f06ae4a60de5891bf0f", "9c8ae69b84f21a2e46df9edf0063a697afec050188ff2884ddc8ab32b5e58c43", "2a82e52f9257715a3a4c1ea76d7bec6e8429301c40f12a69b6b9c257e91b93dd",
    "09c78756f66334dcc2be3dddbd3125d80d16fd20aa14eaee5922d910eedc0d8d", "5b57f2012e8b3bef17266bfcbc8f5a50ed831691489379c49be7b732de548f1f", "3043020e284ca6c4dfe4f6c344ce275b10abf2ba79851e75f62220062252ac44", "e6fbf1d5172fcfc5e8f53dbd80b20348f529c09229c5572a89fab3c3de8abee4", "76542070cc3c8eb7eb555fc41425dd898427c4be7119a8e56e32fcd63d0865f6", "82721d844c04f22502244a87061313e08d49c6e8d3fbee47e12201880a5ce6cb",
    "45ade5c9806fd3585a4ce199adbdf058301a01e625bf514252913e641191edd9", "4ada86d5cca8cf4ac00399a0a16738ee8c944df3767b4af7151ca8b148cfe9e3", "39d9a44f5693a84b8cf74b5d1e757dc949a66ee9377c4d06f7b0aa9cf198e6d5", "4a550a0a8153db5abe7f248dab22772a32db14dad56cfbb3ddd05e0123ce7b74", "c04d6e34aab689c5c0e68eb51753c843e032efa7c16427f8642ee07ab946e981", "48818c6e6eb2ba468317d76accf24e92dd47e6c09c7db349356fad01d834015e",
    "5e7d5a0361c8863df42a52b75b329ecd81a5014208250a468946047df488b672", "b9851f7d66b13dfed3662eb555c2afe78c99131bcf2932be7e7d9dfd7cce9932", "e0bc60c82713f64ef8a57c0c40d02ce24fd0141d5cc3086259c19b1e62a62bea", "4f9f10b304cfe9b2b11fcb1387f694e18f08ea358c7e9f567434d3ad6cbd7fc4", "96cae35ce8a9b0244178bf28e4966c2ce1b8385723a96a6b838858cdd6ca0a1e", "a320480f534776bddb5cdb54b1e93d210a3c7d199e80a23c1b2178497b184c76",
    "1718c24b10aeb8099e3fc44960ab6949ab76a267352459f203ea1036bec382c2", "3ea87a56da3844b420ec2925ae922bc731ec16a4fc44dcbeafdad49b0e61d39c", "3fe1f7584833183e2da842b2f18123186919d4aa9828dbebdb3956429d9607bb", "7a2ec40ff8a1247c532309355f798a779e00acff579c63eec3636ffb2902c1ac", "ba723435a66e490530c3efdfeac868e06fde6e35dcc43fa8528fb1b2c9411ef5", "0e06a93f7888d926e3f96ca2d5607e220ed183f20b5332e885a0bfae947d2241",
    "af3b7a26bddd5de85f59064ba3533a078aef0c8402b6e5533fd70b9c5820b0eb", "3d14c2d4e4ced81e459e4ace7c01466a700000fb94a3bbe944a55fb92693e879", "b2133cc3beef2779a324891c7cf4ba62f26f7108093cb2d3394ab1b0998f4ae3", "e54fc6b51915e222ba6196747a19ebb8dfa651fd2b46a385a0ded647fbfefda0", "472bbe83616e93d3c09a79103ae47d8f71e3d35a966d6e8b22f743218d04171d", "2a8610aefdd0028c6bf074dd18721c0ef8bc43241cc7a653d7aedf2036bdf6b3",
    "481f6cc0511143ccdd7e2d1b1b94faf0a700a8b49cd13922a70b5ae28acaa8c5", "7c2523c985881fb2c2b4cfbe917eb12c4c4b61e898ad4e7160cfca487ca3c4f3", "dec58ab7d7f9fb6bd366cea633274ef3632f8eaa823bf811c14bed255d60e339", "13a5c202e320d0bf9bb2c6e2c7cf380a6f7de5d392509fee260b809c893ff2f9", "28f0116ef42bf718324946f13d787a1d41274a08335d52ee833d5b577f02a32a", "eabc1c385be0b295ec9d66ce5b535849461415b4b95f2c578447dad7b30a2252",
    "17417ebfe065a26e4fe02b9fe45db1e6905c1b61525b948af94f1cd273d81412", "8bf4dec545e105bb54dafcfe6436b67ab8bf0c01d7b575d865810661b858d86f", "b73846dd535927acb39ffca85c45f41197d0380b1477e3448a041b9b94a222b1", "cb5e0fac75c921ae02487fad30c8d0a61eeb3d6c793126fa6e309db854cd3aa1",
]

let PASSWORD_SEQUENCES = [
    "abcdefghijklmnopqrstuvwxyz",
    "zyxwvutsrqponmlkjihgfedcba",
    "0123456789",
    "9876543210",
    "qwertyuiop",
    "poiuytrewq",
    "asdfghjkl",
    "lkjhgfdsa",
    "zxcvbnm",
    "mnbvcxz"
]

var PASSWORD_WARNING = ""

// 黑名单只保存小写 sha256, 新增条目先转小写再计算 sha256 后追加。
func passwordBlocked(lower: String): Bool {
    for (variant in passwordVariants(lower)) {
        let digest = sha256Hex(variant.toArray())
        for (blocked in PASSWORD_BLOCKED_HASHES) {
            if (digest == blocked) {
                return true
            }
        }
    }
    return false
}

func passwordVariants(lower: String): ArrayList<String> {
    let out = ArrayList<String>()
    out.add(lower)
    out.add(passwordCore(lower))
    let oneAsL = passwordLeet(lower, true)
    out.add(oneAsL)
    out.add(passwordCore(oneAsL))
    let oneAsI = passwordLeet(lower, false)
    out.add(oneAsI)
    out.add(passwordCore(oneAsI))
    return out
}

func passwordLeet(text: String, oneAsL: Bool): String {
    let sb = StringBuilder()
    for (c in text.toRuneArray()) {
        var ch = c
        if (c == r'0') {
            ch = r'o'
        } else if (c == r'1') {
            ch = if (oneAsL) { r'l' } else { r'i' }
        } else if (c == r'3') {
            ch = r'e'
        } else if (c == r'4') {
            ch = r'a'
        } else if (c == r'5') {
            ch = r's'
        } else if (c == r'7') {
            ch = r't'
        } else if (c == r'@') {
            ch = r'a'
        } else if (c == r'$') {
            ch = r's'
        } else if (c == r'!') {
            ch = r'i'
        }
        sb.append(ch.toString())
    }
    return sb.toString()
}

func passwordCore(text: String): String {
    var cur = text
    while (true) {
        let next = passwordStripDigits(passwordStripTrailingSymbols(cur))
        if (next == cur) {
            return next
        }
        cur = next
    }
    return cur
}

func passwordStripTrailingSymbols(text: String): String {
    let runes = text.toRuneArray()
    var end = runes.size
    while (end > 0 && !passwordIsAlnum(runes[end - 1])) {
        end--
    }
    return passwordRunes(runes, end)
}

func passwordStripDigits(text: String): String {
    let runes = text.toRuneArray()
    var end = runes.size
    while (end > 0 && runes[end - 1] >= r'0' && runes[end - 1] <= r'9') {
        end--
    }
    return passwordRunes(runes, end)
}

func passwordRunes(runes: Array<Rune>, end: Int64): String {
    let sb = StringBuilder()
    for (i in 0..end) {
        sb.append(runes[i].toString())
    }
    return sb.toString()
}

func passwordIsAlnum(c: Rune): Bool {
    return (c >= r'0' && c <= r'9') || (c >= r'a' && c <= r'z') || (c >= r'A' && c <= r'Z')
}

func passwordAllDigits(runes: Array<Rune>): Bool {
    for (c in runes) {
        if (c < r'0' || c > r'9') {
            return false
        }
    }
    return true
}

func passwordRepeatedPattern(runes: Array<Rune>): Bool {
    if (runes.size <= 1) {
        return true
    }
    for (size in 1..runes.size / 2 + 1) {
        if (runes.size % size != 0) {
            continue
        }
        var same = true
        for (i in size..runes.size) {
            if (runes[i] != runes[i % size]) {
                same = false
                break
            }
        }
        if (same) {
            return true
        }
    }
    return false
}

func passwordHasSequence(lower: String): Bool {
    for (seq in PASSWORD_SEQUENCES) {
        for (i in 0..seq.size - 3) {
            if (lower.contains(seq[i..i + 4])) {
                return true
            }
        }
    }
    return false
}

func passwordClassCount(runes: Array<Rune>): Int64 {
    var lower = false
    var upper = false
    var digit = false
    var symbol = false
    for (c in runes) {
        if (c >= r'a' && c <= r'z') {
            lower = true
        } else if (c >= r'A' && c <= r'Z') {
            upper = true
        } else if (c >= r'0' && c <= r'9') {
            digit = true
        } else {
            symbol = true
        }
    }
    var count = 0
    if (lower) {
        count++
    }
    if (upper) {
        count++
    }
    if (digit) {
        count++
    }
    if (symbol) {
        count++
    }
    return count
}

func validatePassword(password: String, username: String, oldPassword!: String = ""): String {
    let runes = password.toRuneArray()
    if (runes.size < PASSWORD_MIN_LENGTH) {
        return "密码至少 " + PASSWORD_MIN_LENGTH.toString() + " 位"
    }
    if (runes.size > PASSWORD_MAX_LENGTH) {
        return "密码最多 " + PASSWORD_MAX_LENGTH.toString() + " 位"
    }
    if (!oldPassword.isEmpty() && password == oldPassword) {
        return "新密码不能与旧密码相同"
    }
    let lower = password.toAsciiLower()
    let userLower = username.trimAscii().toAsciiLower()
    if (userLower.toRuneArray().size >= 3 && lower.contains(userLower)) {
        return "密码不能包含用户名"
    }
    if (lower.contains("modernmirror") || lower.contains("mirror")) {
        return "密码不能包含服务名"
    }
    if (passwordAllDigits(runes)) {
        return "密码不能全部是数字"
    }
    if (passwordRepeatedPattern(runes)) {
        return "密码不能是重复的片段"
    }
    if (passwordHasSequence(lower)) {
        return "密码不能包含连续的字母或键盘序列"
    }
    if (passwordClassCount(runes) < 2 && runes.size < 16) {
        return "密码需要混合多种字符, 或长度至少 16 位"
    }
    if (passwordBlocked(lower)) {
        return "该密码过于常见, 请换一个"
    }
    return ""
}
