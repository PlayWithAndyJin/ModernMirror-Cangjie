// 团队 Logo 的上传, 读取和校验。

package modernmirror

import stdx.net.http.*
import stdx.encoding.json.*

const BRANDING_LOGO_KEY = "branding_logo"
const BRANDING_LOGO_MAX_BYTES: Int64 = 512 * 1024

func imageMime(data: Array<Byte>): String {
    if (data.size >= 8 && data[0] == 0x89 && data[1] == 0x50 && data[2] == 0x4E &&
        data[3] == 0x47 && data[4] == 0x0D && data[5] == 0x0A &&
        data[6] == 0x1A && data[7] == 0x0A) {
        return "image/png"
    }
    if (data.size >= 3 && data[0] == 0xFF && data[1] == 0xD8 && data[2] == 0xFF) {
        return "image/jpeg"
    }
    if (data.size >= 6) {
        let head = String.fromUtf8(sliceBytes(data, 0, 6))
        if (head == "GIF87a" || head == "GIF89a") {
            return "image/gif"
        }
    }
    if (data.size >= 12 && String.fromUtf8(sliceBytes(data, 0, 4)) == "RIFF" &&
        String.fromUtf8(sliceBytes(data, 8, 12)) == "WEBP") {
        return "image/webp"
    }
    throw HttpError(415, "仅支持 PNG、JPEG、GIF、WebP 格式的图片")
}

func handlePublicBranding(ctx: HttpContext): Unit {
    let out = jObj()
    out.put("logo", jStr(getSetting(BRANDING_LOGO_KEY, def: "")))
    respondJsonObject(ctx, 200, out)
}

func adminSetBrandingLogo(ctx: HttpContext, ip: String): Unit {
    requireAdmin(ctx, ip)
    let part = multipartFile(ctx.request, BRANDING_LOGO_MAX_BYTES + 64 * 1024)
    if (part.data.size == 0) {
        throw HttpError(422, "请选择要上传的图片")
    }
    if (Int64(part.data.size) > BRANDING_LOGO_MAX_BYTES) {
        throw HttpError(413, "Logo 图片不能超过 512KB")
    }
    let mime = imageMime(part.data)
    let url = "data:" + mime + ";base64," + b64Encode(part.data)
    setSetting(BRANDING_LOGO_KEY, url)
    audit("settings.branding_logo", ip, auditDetail([("size", part.data.size.toString())]))
    let out = jObj()
    out.put("logo", jStr(url))
    respondJsonObject(ctx, 200, out)
}

func adminDeleteBrandingLogo(ctx: HttpContext, ip: String): Unit {
    requireAdmin(ctx, ip)
    setSetting(BRANDING_LOGO_KEY, "")
    audit("settings.branding_logo_delete", ip, jObj())
    let out = jObj()
    out.put("logo", jStr(""))
    respondJsonObject(ctx, 200, out)
}
