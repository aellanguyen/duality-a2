# DUALITY — Animation & Visual Framework

**Project:** AELLA — SPEC1 / DUALITY  
**Version:** 1.0 — proposed team baseline  
**Updated:** 11 December 2026  
**Audience:** Teammates thiết kế interaction, animation, p5.js, shader và website.

> Interactions may vary, but timing, easing, response weight, tonal values, and core visual treatments should remain consistent across the work.

## 0. Mục đích và cách sử dụng

Framework này chuyển feedback “animation chưa đồng bộ” thành các thông số cả nhóm có thể áp dụng. Mục tiêu là tạo một ngôn ngữ chuyển động chung: **có trọng lượng, phản hồi rõ, chuyển tiếp liên tục và tiết chế**.

Mỗi artwork vẫn có thể có hình học, cơ chế tương tác và cách kể chuyện riêng. Những thành phần có cùng vai trò — fade, hover, morph, phản hồi chuột, text và CTA — dùng cùng token.

**Trạng thái:** Đây là đề xuất art direction v1 dựa trên brief và feedback trong cuộc trao đổi. Chưa audit source code hoặc đo chuyển động hiện tại. Các số về duration, easing, amplitude, màu và texture là lựa chọn thiết kế đề xuất, không phải thông số thầy đã chỉ định hoặc một tiêu chuẩn bắt buộc từ tài liệu kỹ thuật.

**Cách dùng:**

1. Áp dụng bảng quick reference trước.
2. Chọn recipe đúng vai trò của chuyển động.
3. Giữ các token chung; thay đổi geometry, hướng và kết quả interaction theo ý nghĩa của scene.
4. Khi cần đổi một token nền tảng sau khi xem các scene cạnh nhau, cập nhật một bản dùng chung cho cả nhóm.
5. Ghi ngoại lệ có chủ đích vào handoff của scene để người ghép website hiểu lý do.

---

## 1. Quick reference — bộ thông số chung

Đây là giá trị **mặc định để triển khai**. Các khoảng biến thiên ở phần sau là giới hạn để tinh chỉnh đồng bộ; không phải lời mời cho mỗi teammate chọn một bộ timing khác nhau.

| Hạng mục | Token / mặc định | Quy tắc |
|---|---|---|
| Easing xuất hiện | `cubic-bezier(0.22, 1, 0.36, 1)` | Fade, reveal, artwork đi vào |
| Easing đổi trạng thái | `cubic-bezier(0.4, 0, 0.2, 1)` | Hover, morph, thay đổi cấu trúc |
| Easing thoát | `cubic-bezier(0.4, 0, 1, 1)` | Element rời khỏi composition |
| Press feedback | **120 ms** | Delay 0 ms |
| Hover / focus feedback | **160 ms** | Delay 0 ms |
| UI state / element exit | **240 ms** | Chọn easing theo vai trò |
| Text / opacity reveal | **480 ms** | Dịch Y 16 CSS px khi cần |
| Artwork entry / clip reveal | **720 ms** | Dịch tối đa 32 CSS px cho entry |
| Morph cấu trúc | **960 ms** | Không bounce / overshoot |
| Scene crossfade | **720 ms** | Incoming fade lên trên outgoing còn opaque |
| Stagger | **80 ms / block** | Tổng offset tối đa 240 ms |
| Phản hồi input | **0 ms intentional delay** | Bắt đầu cập nhật ở frame kế tiếp có thể vẽ |
| Mouse follow | **τ = 110 ms** | Đây là damping, không phải delay |
| Background follow / pointer leave | **τ = 180 ms** | Cảm giác nặng và chậm hơn foreground |
| Cường độ theo tốc độ chuột | **Cap 2 normalized units/s; τ = 160 ms** | Đo trong hệ tọa độ canvas |
| Parallax artwork / background | **24 px / 8 px** | Giới hạn độ dài vector, không phải mỗi trục |
| Tilt theo chuột | **Tối đa ±2°** | Artwork; text và CTA giữ ổn định |
| Geometry noise | **160 px/unit; 0.12 units/s** | Biến dạng mượt, seed ổn định |
| Noise displacement | **3 px idle; 6 px active** | Biên độ vector tối đa |
| Rung | **0 px mặc định** | Tension cue: 1.5 px, 6 Hz, 180 ms |
| Tổng displacement phụ | **Tối đa 32 CSS px** | Tổng parallax + noise + shake |
| Grain | **Static, opacity 0.03** | Một layer chung, không phủ text |
| Stroke | **1 CSS px mặc định** | Active / focus tối đa 2 px |
| Shadow | **None mặc định** | Chỉ dùng preset chung nếu cần phân lớp |
| Background | **#080808** | Cùng màu nền giữa các scene |
| Text chính / phụ | **#E8E8E8 / #AAAAAA** | Không lấy xám vật liệu làm màu body text |

---

## 2. Những gì phải giống nhau, những gì được thay đổi

| Thành phần | Cần thống nhất | Có thể thay đổi theo artwork |
|---|---|---|
| Timing | Cùng duration cho cùng loại hành động | Chọn category entry, morph hoặc loop phù hợp |
| Easing | Ba curve chung | Hướng đi, đường đi, tâm biến đổi |
| Input response | Delay 0; cùng damping và giới hạn cường độ | Hút / đẩy / mở / tách / xoay / kết nối |
| Vật liệu | Nền, ramp đen–xám, grain, stroke và shadow | Hình dạng, mật độ, khoảng trống, bố cục |
| Noise | Cùng cách đo scale, speed, amplitude | Seed offset và vùng chịu tác động |
| Narrative | Text, quote và CTA đọc được, thao tác được | Metaphor và trình tự khám phá |
| Readability | Text và điều khiển không rung / biến dạng | Nội dung copy và cách bố trí |

**Quy tắc kiểm tra:** Khi chuyển giữa hai artwork, người dùng có thể gặp một hành vi mới nhưng vẫn nhận ra cùng cảm giác nặng nhẹ, phản hồi và vật liệu.

---

## 3. Đơn vị và thuật ngữ

| Thuật ngữ | Nghĩa trong framework | Ví dụ |
|---|---|---|
| Duration | Thời gian hoàn tất một chuyển tiếp | Morph 960 ms |
| Delay | Thời gian chờ trước khi bắt đầu | Stagger block thứ hai 80 ms |
| Easing | Cách progress tăng / giảm tốc trong duration | Ease enter |
| Damping / τ | Độ bám của một giá trị vào target đang thay đổi | Mouse follow τ = 110 ms |
| Velocity | Tốc độ dịch chuyển thực tế | 8 CSS px/s |
| Amplitude | Độ lệch lớn nhất khỏi trạng thái gốc | Rung 1.5 px |
| Frequency | Số chu kỳ lặp mỗi giây | Rung 6 Hz |
| Noise time rate | Tốc độ đi qua miền noise | 0.12 noise units/s; không gọi là Hz |

### Quy ước đo

- Duration và delay ghi bằng **milliseconds**. Công thức vận tốc dùng **seconds**.
- Khoảng cách hiển thị ghi bằng **CSS pixels**, không phải device pixels hay world units của mô hình 3D.
- Mouse position được chuẩn hóa theo **bounding box của artwork**, không theo toàn bộ màn hình.
- Palette là màu **sRGB** để đối chiếu hình ảnh đầu ra giữa CSS, canvas và shader.
- Mốc review composition: 1920 × 1080; kiểm tra thêm 1440 × 900 và màn hình hẹp nếu website hỗ trợ.
- UI stroke giữ độ dày CSS px. Với artwork trên màn hình hẹp, có thể giảm displacement phụ xuống **0.6×**, không làm toàn bộ animation chậm hơn.
- Các con số “24 px” hoặc “6 px” cho motion phụ là **độ dài vector tối đa**. Nếu clamp riêng từng trục thì đường chéo có thể vượt giới hạn.

### Thời gian phải độc lập với số frame

Dùng thời gian đã trôi qua để tính progress, rotation và velocity. Tránh `position += 1` hoặc `rotation += 0.01` mỗi frame. Với p5.js, `deltaTime` được cung cấp theo milliseconds; với browser animation, timestamp của `requestAnimationFrame` hỗ trợ tính elapsed time. [S3] [S4]

Một morph 960 ms vẫn phải mất 960 ms trên màn hình 60 Hz và 120 Hz; số frame trung gian có thể khác nhau.

---

## 4. Easing và cách sửa fade đang linear

### 4.1 Ba curve dùng chung

| Tên | Giá trị | Cảm giác / ứng dụng |
|---|---|---|
| `ease-enter` | `cubic-bezier(0.22, 1, 0.36, 1)` | Đi vào rõ, giảm tốc mềm khi ổn định |
| `ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | Chuyển trạng thái có tăng và giảm tốc |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Rời đi gọn, không dừng lửng |

Không thêm bounce, elastic hoặc spring vào một scene nếu các scene cùng vai trò vẫn dùng ba curve này. Độ “sống” của artwork đến từ hình học và response, không cần mọi element đều nảy.

### 4.2 Phân biệt đường đi và tốc độ

**Đường đi thẳng vẫn có thể có easing.** Bézier timing điều khiển tốc độ thay đổi progress; Bézier path điều khiển vị trí trong không gian. Với CSS easing, trục x là input progress và trục y là output progress. [S1] [S2]

Vì vậy, để sửa fade hiện tại:

1. Giữ duration **480 ms**.
2. Dùng `ease-enter` cho opacity **0 → 1**.
3. Nếu cần chuyển động đi kèm, dùng `translateY(16px) → translateY(0)` với cùng duration và easing.
4. Không thêm một đường bay cong chỉ để giải quyết cảm giác linear.
5. Nếu transition mang ý nghĩa mở / tách / nén / giải phóng, thể hiện thao tác đó trong geometry; fade chỉ hỗ trợ.

### 4.3 Khi nào vẫn dùng linear?

Linear phù hợp với **phase quay liên tục**, dòng chuyển động có vận tốc đều, hoặc đồng hồ dùng để sample noise. Ví dụ bánh xe quay đều 15°/s dùng phase tuyến tính; lúc bắt đầu hoặc chuyển trạng thái vẫn có thể được easing.

Với scroll-scrub, map tiến độ scroll trực tiếp vào scene progress. Đừng khởi động lại tween 720 ms ở từng scroll event. Chỉ dùng timeline có duration khi một trigger thực sự bắt đầu chuyển tiếp.

---

## 5. Duration, speed và delay

### 5.1 Chọn timing theo vai trò

| Hành động | Mặc định | Khoảng để cả nhóm cùng tinh chỉnh | Biên độ / ghi chú |
|---|---:|---:|---|
| Press | 120 ms | 100–160 ms | Scale nút nhỏ nhất 0.99; có thể chỉ đổi màu |
| Hover / focus | 160 ms | 140–200 ms | Không làm nút chạy theo chuột |
| UI state | 240 ms | 200–320 ms | Màu, underline, trạng thái selected |
| Element exit | 240 ms | 200–320 ms | Ease exit |
| Text / quote reveal | 480 ms | 400–560 ms | Opacity; translate tối đa 16 px |
| Artwork entry | 720 ms | 640–800 ms | Translate tối đa 32 px hoặc opacity |
| Clip reveal | 720 ms | 640–800 ms | Một mask chính |
| Structural morph | 960 ms | 800–1120 ms | Một biến đổi có ý nghĩa |
| Scene crossfade | 720 ms | 640–800 ms | Ease standard; xem compositing rule bên dưới |

Các duration khác nhau theo **vai trò**, không theo người làm. Trong cùng bản build, ba teammate dùng cùng giá trị mặc định cho cùng category.

**Scene crossfade baseline:** giữ outgoing scene opaque ở dưới, fade incoming scene từ opacity 0 → 1 trong 720 ms + ease-standard, rồi gỡ outgoing. Mỗi scene có nền đầy đủ #080808 trong vùng blend; outgoing ngừng nhận input ngay khi bắt đầu chuyển. Không đồng thời đặt outgoing = 1 − p và incoming = p bằng hai opacity layer thông thường vì phép compositing có thể tạo một khoảng tối giữa transition. Nếu blend trong shader, có thể render hai scene có nền opaque thành texture rồi dùng `mix(outgoing, incoming, easedProgress)`.

### 5.2 Chuyển động liên tục

| Loại | Mặc định | Giới hạn / cách dùng |
|---|---:|---|
| Dòng dịch chuyển đều | 8 CSS px/s | Có thể dùng preset tension 12 px/s; reading 4 px/s |
| Rotation ambient | 15°/s | Một vòng 24 s; tăng tối đa 20°/s khi có lý do |
| Breathing / oscillation nhẹ | Chu kỳ 12 s | Scale tối đa ±1.5%; không áp dụng cho text |
| Geometry noise evolution | 0.12 units/s | Dùng cùng tốc độ clock, đổi amplitude theo state |

Chu kỳ breathing và vận tốc tuyến tính là hai kiểu chuyển động khác nhau; không lấy “12 s” làm duration cho mọi loop. Loop phải nối liên tục, không giật khi quay về frame đầu.

### 5.3 Delay và stagger

- Hover, press, drag và pointer response: **0 ms intentional delay**.
- Text reveal: delay đầu **0 ms**; các block sau cách nhau **80 ms**.
- Tối đa **4 block** trong một chuỗi: offset 0 / 80 / 160 / 240 ms.
- Stagger theo **block hoặc dòng**, không chạy từng ký tự của cả đoạn văn.
- Nếu có nhiều block hơn, chia theo section; không kéo dài chuỗi chờ.
- Quote và CTA bắt đầu xuất hiện khi người dùng đến vùng nội dung; không đợi artwork hoàn tất một loop.
- Không dùng animation làm khóa bắt người dùng chờ để bấm CTA hoặc đọc tiếp.
- Text vẫn ở lại để đọc; không tự biến mất vì đã hết một khoảng thời gian tùy ý.

### 5.4 Input mới xuất hiện khi animation chưa xong

Retarget từ trạng thái đang hiển thị. Không reset về frame đầu và không xếp hàng hàng chục animation khi người dùng hover / click nhanh. Một element chỉ có một cơ chế đang điều khiển cùng một thuộc tính ở một thời điểm.

---

## 6. Mouse response — tốc độ chuột và độ bám

“Speed chuột” trong tài liệu là cách **artwork phản hồi** với input. Giữ native cursor hoạt động bình thường.

### 6.1 Chuẩn hóa input

Trong bounding box của artwork:

```text
u = clamp((clientX - left) / width, 0, 1)
v = clamp((clientY - top) / height, 0, 1)

xNormalized = 2u - 1
yNormalized = 2v - 1
```

Tính lại bounding box khi layout thay đổi. Nếu container bị transform, quy đổi input về hệ tọa độ của container trước.

### 6.2 Response chung

| Thuộc tính | Mặc định | Ghi chú |
|---|---:|---|
| Foreground follow | τ = 110 ms | Bắt đầu phản hồi ngay, rồi tiến dần đến target |
| Background follow | τ = 180 ms | Chậm hơn foreground |
| Pointer leave | τ = 180 ms | Trở về trạng thái trung tính |
| Speed intensity smoothing | τ = 160 ms | Tránh một cử động chuột gây spike |
| Foreground parallax | Tối đa 24 CSS px | Độ dài vector |
| Background parallax | Tối đa 8 CSS px | Độ dài vector |
| Tilt | Tối đa ±2° | Không tilt text, quote hoặc CTA |

Damping τ = 110 ms đi được khoảng **63% quãng đường đến target cố định sau 110 ms**, và khoảng **95% sau 330 ms** theo công thức ở phần implementation. Nó không có nghĩa là chờ 110 ms mới phản hồi.

### 6.3 Tốc độ chuột điều khiển cường độ

```text
speed = sqrt((u - previousU)^2 + (v - previousV)^2) / actualSampleSeconds
intensityTarget = clamp(speed / 2.0, 0, 1)
```

Một normalized unit ở đây là toàn chiều rộng hoặc chiều cao của canvas theo từng trục. Đây là thang cường độ tương đối với canvas, không phải m/s hoặc tốc độ vật lý.

- Pointer event chỉ cập nhật vị trí thô mới nhất. Sample vị trí đó ở mỗi render tick bằng thời gian thật giữa hai sample, rồi luôn cập nhật previousU / previousV. Khi vị trí không đổi, speed = 0; không giữ tốc độ của pointer event cuối.
- Không tính velocity từ tọa độ đã damping. Nếu sample time không tăng, giữ intensity target bằng 0 cho lần đo đó.
- Không chia quãng đường đầy đủ cho một delta time đã bị clamp nhỏ.
- Reset sample trước khi pointer vào lại, khi resize hoặc trở lại tab.
- Smooth intensity bằng τ = 160 ms.
- Intensity tăng **amplitude hoặc mật độ phản hồi trong giới hạn chung**; không tùy tiện tăng cả duration, tốc độ, shadow và grain cùng lúc.
- UI vẫn phản hồi trực tiếp, không chịu mouse damping của artwork.

### 6.4 Touch và keyboard

Trên thiết bị không có hover, tắt hover-parallax. Có thể map interaction chính sang tap / drag; các thao tác kéo không chặn scroll dọc ngoài vùng thực sự cần drag. CTA và navigation là element DOM có focus; không để chức năng chính chỉ tồn tại khi rê chuột.

---

## 7. Rung, wobble và giới hạn chuyển động

### 7.1 Tách ba loại

- **Drift:** chuyển động nền chậm và có hướng.
- **Organic deformation:** hình học thay đổi nhẹ bằng noise.
- **Shake:** dao động ngắn tạo một dấu hiệu căng thẳng cụ thể.

Không thay organic deformation bằng random position mới mỗi frame.

### 7.2 Preset rung

| Thuộc tính | Bình thường | Tension cue |
|---|---:|---:|
| Amplitude | 0 px | 1.5 CSS px; hard cap 2 px |
| Frequency | 0 | 6 Hz |
| Duration | 0 | 180 ms |
| Cooldown | — | Ít nhất 1200 ms giữa hai cue |
| Phạm vi | — | Một object hoặc cụm focal |
| Text / CTA / camera | 0 | Luôn 0 |

Rung có envelope vào và ra, không bật / tắt đột ngột:

```text
p = clamp(elapsedSeconds / 0.18, 0, 1)
envelope = sin(PI * p)^2
xOffset = amplitude * envelope * cos(2 * PI * 6 * elapsedSeconds)
yOffset = 0.6 * amplitude * envelope * sin(2 * PI * 6 * elapsedSeconds)
```

Không loop cue này liên tục; trigger phải gắn với một thay đổi có ý nghĩa.

### 7.3 Budget tổng

```text
secondaryOffset = clampVector(parallax + organicOffset + shakeOffset, 32 CSS px)
renderedPosition = basePosition + secondaryOffset
```

Tính offset từ **base state**, không cộng dồn noise vào vị trí qua từng frame. Trong entry hoặc morph lớn, ưu tiên chuyển động chính; có thể tạm đưa secondary offset về 0 để hình không bị kéo theo nhiều hướng.

---

## 8. Clipping, masking và layer

### 8.1 Quy tắc clipping

- Artwork nằm trong container có ranh giới rõ; dùng `overflow: hidden` hoặc mask trong canvas khi cần.
- Text, quote, CTA và focus ring nằm ở layer DOM riêng, ngoài clipping trang trí.
- Nếu object không có chủ đích đi ra ngoài khung, chừa tối thiểu **32 px** cho phần translation phụ. Clip boundary còn phải chứa bounding box ở tilt ±2° và scale lớn nhất, cộng stroke / shadow và quãng entry nếu có; không coi 32 px là clearance đủ cho mọi kích thước object.
- Nếu crop là một phần ý nghĩa của scene, xác định crop boundary ngay từ composition; không để clipping là lỗi ngẫu nhiên do đổi viewport.
- Mặc định mép mask sắc, **feather 0 px**. Nếu scene cần mask mềm để diễn đạt vật liệu, dùng một preset có tên, ghi rõ trong handoff.
- Reveal bằng clip dùng **720 ms + ease-enter**.
- Các phần tham gia cùng một reveal dùng cùng progress; không cho mask và geometry chạy hai clock khác nhau.

`clip-path` xác định vùng nhìn thấy và ẩn phần nằm ngoài, kể cả nội dung của element đó. Vì vậy cần tách artwork khỏi nội dung đọc và điều khiển. [S8]

### 8.2 Quy tắc shape

- Có thể dùng circle, inset hoặc polygon theo motif.
- Với polygon morph, giữ cùng số đỉnh và thứ tự tương ứng trong hai trạng thái để kiểm soát kết quả.
- Nếu hai shape không có tương ứng tốt, dùng crossfade giữa hai mask hoặc thiết kế lại topology.
- Kiểm tra ở cả đầu, giữa và cuối animation; không chỉ kiểm tra still frame cuối.
- Một scene có tối đa một clip reveal lớn đang diễn ra cùng lúc.

### 8.3 Thứ tự layer

1. Background chung.
2. Artwork / canvas bên trong clipping container.
3. Grain bên trong vùng artwork.
4. Text và quote ở layer ổn định.
5. CTA, navigation và focus state.

Grain phải có `pointer-events: none`. Tránh để nhiều canvas hoặc overlay trong suốt vô tình chặn click.

---

## 9. Geometry noise và surface texture

### 9.1 Geometry noise — làm hình thay đổi

| Thuộc tính | Mặc định | Giới hạn |
|---|---:|---|
| Spatial scale | 160 CSS px / noise unit | 120–200 px nếu cả nhóm cùng tinh chỉnh |
| Time rate | 0.12 noise units/s | 0.08–0.16; dùng một giá trị chung |
| Idle amplitude | 3 CSS px | Vector length |
| Active / tension amplitude | 6 CSS px | Vector length |
| Reading-state amplitude | 1 CSS px | Ngoài vùng text |
| p5 noise detail | 3 octaves, falloff 0.5 | Áp dụng chung |
| Seed | 2026 | Khởi tạo một lần |

`noise()` tạo đầu ra mượt khi input gần nhau; `noiseSeed()` giúp lặp lại pattern với cùng seed. `noiseDetail()` điều chỉnh các lớp chi tiết của noise. [S5] [S6] [S7]

- Gọi `noiseSeed(2026)` và `noiseDetail(3, 0.5)` một lần trong phần khởi tạo.
- Nếu các scene dùng chung một p5 instance, không reseed khi đổi scene.
- Dùng offset tọa độ riêng cho scene, ví dụ 0 / 100 / 200, để có variation cùng tính chất.
- Với shader, dùng cùng định nghĩa scale / time rate / amplitude; không giả định noise của shader và p5 tạo ra cùng ảnh chỉ vì seed giống nhau.
- Time rate là tốc độ sample noise, không phải số lần rung mỗi giây.
- Đổi amplitude bằng một chuyển tiếp state 240 ms; giữ noise phase liên tục.
- Noise chỉ làm biến dạng artwork, không làm méo toàn website.

### 9.2 Grain — vật liệu bề mặt

| Thuộc tính | Quy tắc |
|---|---|
| Nguồn | Texture nhóm tự tạo bằng code |
| Pattern | Monochrome; generate một lần và reuse |
| Kích thước mẫu | Tile 256 × 256 CSS px; grain khoảng 1–2 CSS px |
| Opacity | 0.03 mặc định; toàn nhóm có thể tinh chỉnh 0.02–0.05 |
| Blend mode | Normal |
| Số layer | Một layer tại vùng artwork của scene đang hiển thị |
| Animation | Tĩnh mặc định |
| Text / CTA | Không phủ grain |

Không generate texture random mới mỗi frame. Không chồng grain của từng artwork lên một grain toàn trang làm độ đậm tăng khi ghép scene. Nếu cần grain động cho một khoảnh khắc cụ thể, ghi đó là ngoại lệ; không tự đổi vật liệu toàn bộ scene.

---

## 10. Palette, shading, stroke, shadow và background

### 10.1 Palette đen–xám

| Vai trò | Hex | Quy tắc sử dụng |
|---|---|---|
| Background | **#080808** | Nền chính của toàn trải nghiệm |
| Surface / reading panel | **#111111** | Vùng panel hoặc lớp trên nền |
| Artwork dark | **#202020** | Khối tối trong artwork |
| Artwork shade | **#3A3A3A** | Bậc bóng / nét trang trí tối |
| Artwork midtone | **#707070** | Mặt trung gian, cấu trúc chính |
| Artwork light | **#B8B8B8** | Mặt sáng |
| Artwork highlight | **#D6D6D6** | Điểm nhấn nhỏ |
| Main text | **#E8E8E8** | Heading, quote và nội dung chính |
| Secondary text | **#AAAAAA** | Chú thích và nội dung phụ |
| Essential UI boundary | **#666666** | Border cần nhận biết trên nền tối |
| CTA fill / focus ring | **#E8E8E8** | CTA chữ #080808; focus 2 px |

Không tự thêm tint xanh / tím / nâu vào grayscale. Nếu xuất hiện một màu nhấn có ý nghĩa riêng, định nghĩa thành token chung và ghi role của nó.

**Độ đọc:** Giữ body text ở mức tương phản tối thiểu 4.5:1 với nền thực tế. Dùng 3:1 cho cue UI cần thiết để nhận biết điều khiển / trạng thái. Artwork trang trí có thể có vùng tương phản thấp; không dùng những màu đó cho thông tin người dùng cần đọc hoặc điều khiển cần nhận ra. [S9] [S10]

### 10.2 Shading

- Dùng cùng ramp từ dark → shade → midtone → light.
- Hướng sáng mặc định từ **phía trên bên trái trong khung nhìn**.
- Nếu dùng diffuse lighting: bắt đầu với trọng số chuẩn hóa ambient **0.2**, diffuse **0.8**, ví dụ `shade = 0.2 + 0.8 * max(dot(normal, light), 0)` với normal và light đã normalize. Đây không phải giá trị RGB để truyền trực tiếp vào một API dùng thang 0–255; quy đổi theo color mode / renderer trước khi áp dụng. Không thêm specular / bloom mặc định.
- Cùng một vật liệu phải giữ cách phản ứng với ánh sáng giữa các scene.
- Đối chiếu ảnh render đầu ra với palette sRGB; không dùng gamma hoặc tone mapping khác nhau giữa các artwork mà không kiểm tra.
- Trong vùng có text, giữ nền ổn định. Nếu artwork phía sau làm mất độ đọc, dùng reading panel hoặc dành khoảng trống cho copy.

### 10.3 Stroke

| Loại | Quy tắc |
|---|---|
| Filled artwork | Không bắt buộc có outline |
| Structural / wireframe line | 1 CSS px mặc định; tối đa 1.5 px |
| UI boundary | 1 CSS px |
| Selected / focus state | 2 CSS px |
| Text outline | Không dùng mặc định |

Đo stroke theo độ dày nhìn thấy trên màn hình. Với artwork 3D, world-space thickness cần được quy đổi / kiểm tra ở camera thực tế.

Nét của geometry góc cạnh có thể dùng miter; đường cong organic có thể dùng round. Giữ cùng quy tắc cho cùng loại hình; tránh stroke đột ngột dày lên khi zoom hoặc khi đổi scene.

### 10.4 Shadow

**Mặc định: none.** Chỉ dùng khi shadow giúp người xem hiểu hai layer khác nhau.

Preset phụ duy nhất:

```css
box-shadow: 0 8px 24px 0 rgba(0, 0, 0, 0.24);
```

CTA mặc định flat, không glow. Không để từng artwork có một kiểu neon, blur hoặc drop shadow riêng. Shadow không phải cách sửa contrast cho body text.

### 10.5 Background

- Tất cả scene dùng #080808 ở nền gốc.
- Không có flash trắng / đen khi canvas mount, resize hoặc chuyển scene.
- Canvas trong suốt phải nằm trên đúng nền chung.
- Gradient, vignette và bloom không có trong baseline v1; chỉ thêm khi chúng có vai trò rõ và được dùng nhất quán.
- Nền và grain không được tự đổi cường độ chỉ vì người dùng rê chuột nhanh.

---

## 11. State và recipe chung

### 11.1 State presets

Timing của hover, entry và morph vẫn giữ nguyên giữa các state. Bảng này chỉ thay đổi mức hoạt động của artwork.

| State | Dòng chuyển động | Noise amplitude | Pointer parallax | Shake |
|---|---:|---:|---:|---|
| Idle | 8 px/s nếu scene có flow | 3 px | 0 khi không có pointer | 0 |
| Exploring | 8 px/s | Tối đa 6 px | Tối đa 24 px | 0 |
| Tension cue | Tối đa 12 px/s | Tối đa 6 px | Tối đa 24 px | Một burst 180 ms khi có trigger |
| Reading / CTA | 4 px/s ngoài vùng đọc | Tối đa 1 px | 0 toàn scene đang đọc | 0 |

Idle và Exploring có shake = 0. Chuyển các thông số state bằng 240 ms + ease-standard; geometry morph chính vẫn dùng 960 ms.

**Trigger Reading / CTA dùng chung:** controller của website bật state này khi section quote / CTA trở thành section hiện hành, hoặc khi mở một overlay đọc nội dung. Tất cả artwork trong section đó nhận cùng state; không tự suy ra trạng thái đọc bằng khoảng cách từ chuột đến text. Khi section / overlay đọc kết thúc, controller trả scene về Idle hoặc Exploring. Vùng text và điều khiển luôn được loại khỏi pointer response ở mọi state.

### 11.2 Entry → interaction → reading

| Giai đoạn | Quy tắc |
|---|---|
| Entry | Artwork 720 ms; text 480 ms; stagger tối đa 240 ms |
| Interaction | Input delay 0; τ 110 ms; giữ budget displacement |
| Structural change | 960 ms; dùng geometry để thể hiện ý nghĩa |
| Settling / balance | Giảm amplitude về preset phù hợp; không bắt buộc mọi thứ đứng im |
| Quote / CTA | Text ổn định, contrast rõ, nội dung ở lại; nút thao tác được |

Một artwork có thể mở ra, một artwork có thể tách lớp, một artwork có thể tránh hoặc hút pointer. Tất cả vẫn dùng cùng đơn vị phản hồi, thời gian và vật liệu.

### 11.3 Ví dụ áp dụng vào motif DUALITY

Các ví dụ dưới đây là hướng gợi ý nếu nhóm tiếp tục dùng wheel, panopticon và organic form.

| Motif | Interaction có thể riêng | Chất lượng phải giữ chung |
|---|---|---|
| Wheel | Quay, đổi trục, mở tâm | Rotation 15°/s; state morph 960 ms; cùng shade và stroke |
| Panopticon | Nén không gian, phân ô, đổi hướng quan sát | Cùng response τ 110 ms; chỉ rung khi có cue rõ |
| Organic form | Len qua khe, giãn, phản ứng mềm | Noise cùng scale / rate; displacement 3–6 px |
| Quote + CTA | Mời đọc và thực hiện bước tiếp theo | Reveal 480 ms; không rung, không bị mask hoặc pointer kéo lệch |

Animation cần giúp người xem hiểu điều gì đang thay đổi và vì sao điều đó liên quan đến thông điệp. Việc “balance” xuất hiện không nhất thiết đồng nghĩa với dừng toàn bộ chuyển động.

---

## 12. Implementation reference

Các snippet dưới đây minh họa cách thực hiện token. Đây không phải patch đã tích hợp với source code của project. Đặt implementation dùng chung ở cấp website để tránh mỗi teammate sao chép rồi thay đổi riêng.

### 12.1 CSS tokens và fade có easing

```css
:root {
  --du-ease-enter: cubic-bezier(0.22, 1, 0.36, 1);
  --du-ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
  --du-ease-exit: cubic-bezier(0.4, 0, 1, 1);

  --du-press: 120ms;
  --du-feedback: 160ms;
  --du-state: 240ms;
  --du-reveal: 480ms;
  --du-artwork: 720ms;
  --du-morph: 960ms;
  --du-stagger: 80ms;

  --du-bg: #080808;
  --du-surface: #111111;
  --du-art-dark: #202020;
  --du-art-shade: #3a3a3a;
  --du-art-mid: #707070;
  --du-art-light: #b8b8b8;
  --du-art-highlight: #d6d6d6;
  --du-text: #e8e8e8;
  --du-text-secondary: #aaaaaa;
  --du-ui-boundary: #666666;

  --du-stroke: 1px;
  --du-focus-stroke: 2px;
  --du-grain-opacity: 0.03;
  --du-shadow: none;
  --du-shadow-depth: 0 8px 24px 0 rgba(0, 0, 0, 0.24);
}

.du-scene {
  background: var(--du-bg);
  color: var(--du-text);
}

.du-art-clip {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

/* Grain ở trong du-art-clip; copy và CTA ở ngoài. */
.du-grain {
  position: absolute;
  inset: 0;
  opacity: var(--du-grain-opacity);
  mix-blend-mode: normal;
  pointer-events: none;
}

/* Nội dung mặc định visible, kể cả khi script không khởi chạy. */
.du-reveal {
  opacity: 1;
  transform: none;
}

.du-reveal.is-entering {
  animation: du-reveal var(--du-reveal)
    var(--du-ease-enter) both;
  animation-delay: var(--du-item-delay, 0ms);
}

/* Set du-item-delay thành 0 / 80 / 160 / 240 ms theo block. */
@keyframes du-reveal {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.du-cta {
  background: var(--du-text);
  color: var(--du-bg);
  border: var(--du-stroke) solid var(--du-text);
  box-shadow: none;
  transition:
    background-color var(--du-feedback) var(--du-ease-standard),
    transform var(--du-press) var(--du-ease-standard);
}

@media (hover: hover) {
  .du-cta:hover { background: var(--du-art-highlight); }
}

.du-cta:active { transform: scale(0.99); }

.du-cta:focus-visible {
  outline: var(--du-focus-stroke) solid var(--du-text);
  outline-offset: 4px;
}

/* Chỉ opacity ngắn, không translate hoặc stagger. */
@media (prefers-reduced-motion: reduce) {
  .du-reveal.is-entering {
    animation: du-fade-only 120ms linear both;
    animation-delay: 0ms;
  }
  .du-cta { transition: none; }
  .du-cta:active { transform: none; }
}

@keyframes du-fade-only {
  from { opacity: 0; }
  to   { opacity: 1; }
}
```

Gắn class entry một lần khi block đi vào vùng xem. Nếu JavaScript hoặc animation bị tắt, trạng thái mặc định vẫn phải hiển thị nội dung.

**Tách quyền điều khiển transform:** đặt reveal trên wrapper, còn press feedback trên nút con. Không đặt `.du-reveal.is-entering` và `.du-cta` trên cùng element vì animation có fill mode `both` sẽ giữ quyền điều khiển transform, làm mất scale khi nhấn. Với artwork cũng tách entry / morph khỏi layer secondary motion, hoặc compose các transform trong một renderer duy nhất.

```html
<div class="du-reveal is-entering" style="--du-item-delay: 80ms">
  <button class="du-cta" type="button">CTA label</button>
</div>
```

### 12.2 Damping và giới hạn vector

```js
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// dtSeconds là elapsed time thật của frame đang hoạt động.
// tauMs là time constant, không phải một khoảng delay.
function damp(current, target, dtSeconds, tauMs = 110) {
  const dt = Math.max(0, dtSeconds);
  const tau = Math.max(tauMs / 1000, 0.000001);
  return target + (current - target) * Math.exp(-dt / tau);
}

function clampVector(x, y, maxLength) {
  const length = Math.hypot(x, y);
  if (length === 0 || length <= maxLength) return { x, y };
  const scale = maxLength / length;
  return { x: x * scale, y: y * scale };
}

// Smooth từng coordinate, rồi clamp vector kết quả khi cần.
// offset = clampVector(parallaxX + noiseX + shakeX,
//                      parallaxY + noiseY + shakeY, 32);
```

Dùng cùng τ giữa các scene. Tránh `lerp(current, target, 0.1)` mỗi frame vì cảm giác response sẽ thay đổi theo frame rate.

### 12.3 Match CSS cubic-bezier trong canvas

CSS cubic-bezier cần tìm điểm có **x = time progress**, rồi lấy y của điểm đó. Không lấy trực tiếp y(time progress), và không thay bằng hàm vẽ Bézier path. [S1]

```js
function cubicBezierProgress(progress, x1, y1, x2, y2) {
  const p = Math.min(1, Math.max(0, progress));
  if (p === 0 || p === 1) return p;

  function axis(t, a, b) {
    const r = 1 - t;
    return 3 * r * r * t * a + 3 * r * t * t * b + t * t * t;
  }

  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i += 1) {
    const t = (low + high) / 2;
    if (axis(t, x1, x2) < p) low = t;
    else high = t;
  }
  return axis((low + high) / 2, y1, y2);
}

function revealState(activeElapsedMs, delayMs = 0) {
  const progress = (activeElapsedMs - delayMs) / 480;
  const eased = cubicBezierProgress(progress, 0.22, 1, 0.36, 1);
  return {
    opacity: eased,
    translateY: 16 * (1 - eased)
  };
}
```

Helper này dùng cho các curve baseline có x trong [0,1]. Tính eased progress một lần cho mỗi transition mỗi frame, rồi dùng chung cho các vertex; không chạy solver riêng trên từng vertex.

### 12.4 Noise offset trong p5 instance mode

Khởi tạo một lần trong setup chung: `p.noiseSeed(2026)` và `p.noiseDetail(3, 0.5)`.

```js
function organicOffset(
  p, xCssPx, yCssPx, activeTimeSeconds,
  amplitudePx = 3, sceneOffset = 0
) {
  const sx = xCssPx / 160 + sceneOffset;
  const sy = yCssPx / 160;
  const t = activeTimeSeconds * 0.12;

  const nx = 2 * p.noise(sx, sy, t) - 1;
  const ny = 2 * p.noise(sx + 37, sy + 61, t) - 1;
  const unit = clampVector(nx, ny, 1);

  return {
    x: unit.x * amplitudePx,
    y: unit.y * amplitudePx
  };
}
```

Trong global mode, dùng API tương ứng của instance hiện tại. Giữ phase liên tục và cộng offset lên base state.

---

## 13. Reduced motion, pause và performance

### 13.1 Reduced motion

Nhận `prefers-reduced-motion` ở cả CSS và JavaScript. CSS media query không tự tắt animation đang chạy trong canvas. [S11] [S12]

Trong mode reduce:

- Tắt parallax, shake, breathing và ambient displacement.
- Dùng still state có ý nghĩa hoặc chuyển giữa các state qua input.
- Có thể giữ opacity transition 120 ms; không stagger.
- Quote, text và CTA luôn sẵn sàng.
- Không phụ thuộc vào sự kiện animation hoàn tất để mở khóa nội dung.

```js
const reducedMotionQuery =
  window.matchMedia("(prefers-reduced-motion: reduce)");

let reducedMotion = reducedMotionQuery.matches;

reducedMotionQuery.addEventListener("change", (event) => {
  reducedMotion = event.matches;
});

// Renderer phải đọc biến này:
// reducedMotion === true:
//   parallax = 0; shake = 0; ambient displacement = 0;
//   render trạng thái tĩnh có ý nghĩa.
// Không chỉ khai báo biến rồi để canvas tiếp tục chuyển động.
```

### 13.2 Tab visibility và pause

Khi tab không hiển thị, pause artwork clock; khi quay lại, reset timestamp và pointer-speed sample. Không tích phân toàn thời gian tab bị ẩn vào một frame.

Timed transition dùng **active elapsed time**, tức thời gian thực đã trôi qua sau khi trừ khoảng pause. Pause / resume mọi CSS hoặc Web Animations timeline cần đồng bộ với scene, gồm entry và crossfade cũng như ambient loop. Không để một CSS transition tự chạy đến cuối trong khi morph canvas tương ứng đã pause; các layer có quan hệ này cần một timeline được quản lý chung.

Nếu có particle simulation cần chống bước thời gian quá lớn, có thể dùng `dtSim = Math.min(rawDt, 0.05)`. Đây là bảo vệ riêng cho simulation: nó sẽ làm simulation chạy chậm khi xuống dưới 20 fps. Không dùng dtSim này để tính deadline 480 / 720 / 960 ms, hoặc làm mẫu số tính tốc độ chuột.

### 13.3 Performance

- Ưu tiên opacity / transform cho chuyển động DOM thông thường; đo riêng chi phí của mask, filter và canvas. [S13]
- Mục tiêu review là khoảng 60 fps trên thiết bị trình bày; máy 120 Hz vẫn giữ cùng tốc độ theo thời gian.
- Nếu nặng, giảm số particle, sample hoặc độ phân giải render trước; giữ duration và response tokens.
- Mỗi scene chỉ có một chuyển động focal mạnh; phần nền nhẹ hơn.
- Không dùng `transition: all` trên các element động.
- Có cách pause ambient motion nếu nó tiếp tục chạy cạnh nội dung cần đọc.

---

## 14. Handoff cho từng teammate

Copy block này vào ghi chú của mỗi scene:

```text
SCENE NAME:
OWNER:
CONCEPT / USER TAKEAWAY:

INPUT:
[hover / drag / click / scroll / keyboard / touch]

OUTPUT:
[open / separate / rotate / compress / deform / reveal ...]

SHARED TOKENS USED:
entry 720 / text 480 / morph 960 / feedback 160 / state 240
ease-enter / ease-standard / ease-exit
mouse tau 110 / background tau 180
background #080808 / grain 0.03 / stroke 1px

LOCAL VARIATION:
[geometry, direction, noise offset, layout, density ...]

CLIPPING BOUNDARY:
TEXT / QUOTE / CTA SAFE AREA:
REDUCED-MOTION STATE:
MOBILE / TOUCH BEHAVIOR:
TRANSITION TO NEXT SCENE:

DELIBERATE EXCEPTION, IF ANY:
[which rule changes, value, and narrative reason]
```

### Review trước khi ghép

- [ ] Fade dùng đúng easing; không nhầm path với timing.
- [ ] Cùng vai trò thì cùng duration giữa các scene.
- [ ] Pointer response bắt đầu ngay; damping không trở thành delay.
- [ ] Chuyển động dùng elapsed time, không phụ thuộc số frame.
- [ ] Mouse-speed sample được reset sau resize / tab return / re-entry.
- [ ] Tổng parallax + noise + shake không vượt budget.
- [ ] Không có rung trên text, quote, CTA hoặc camera.
- [ ] Grain chỉ có một layer và không bị nhân đôi khi ghép.
- [ ] Background, shade, stroke và shadow khớp palette.
- [ ] Không crop chữ, focus ring hoặc nút.
- [ ] Text ở lại đủ để người dùng tự đọc; CTA không bị animation khóa.
- [ ] Reduced motion vẫn giữ nội dung và chức năng.
- [ ] Review cạnh nhau: một lượt idle, một lượt pointer chậm, một lượt pointer nhanh, một lượt chuyển scene.

**Thứ tự triển khai:** sửa timing / easing → đồng bộ input response → clipping và layer → noise / texture / grayscale → kiểm tra narrative, quote và CTA trong trải nghiệm hoàn chỉnh.

---

## 15. Nguồn kỹ thuật

Các nguồn dưới đây xác nhận cơ chế API và các nguyên tắc kỹ thuật. **Chúng không quy định những con số art direction của DUALITY.** Duration, curve lựa chọn, tau, amplitude, palette và intensity trong framework là đề xuất thiết kế của bản v1.

- **[S1]** — W3C — CSS Easing Functions Level 1
- **[S2]** — MDN — cubic-bezier()
- **[S3]** — MDN — requestAnimationFrame()
- **[S4]** — p5.js — deltaTime
- **[S5]** — p5.js — noise()
- **[S6]** — p5.js — noiseSeed()
- **[S7]** — p5.js — noiseDetail()
- **[S8]** — MDN — clip-path
- **[S9]** — W3C WAI — Contrast (Minimum)
- **[S10]** — W3C WAI — Non-text Contrast
- **[S11]** — MDN — prefers-reduced-motion
- **[S12]** — W3C WAI — JavaScript reduced motion
- **[S13]** — web.dev — High-performance CSS animations

Accessed: 11 December 2026.


[S1]: https://www.w3.org/TR/css-easing-1/
[S2]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function/cubic-bezier
[S3]: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
[S4]: https://p5js.org/reference/p5/deltaTime/
[S5]: https://p5js.org/reference/p5/noise/
[S6]: https://p5js.org/reference/p5/noiseSeed/
[S7]: https://p5js.org/reference/p5/noiseDetail/
[S8]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path
[S9]: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
[S10]: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
[S11]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
[S12]: https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40
[S13]: https://web.dev/articles/animations-guide
