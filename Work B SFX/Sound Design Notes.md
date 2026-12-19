# Work B · Resistance ↔ Adaptation

Bộ ba cue đi theo chuyển động của tác phẩm. **Break** đánh dấu cú tách, **Shift** giữ lại ma sát khi các lớp dịch chuyển, và **Settle** đi cùng lúc các lớp trở về. Mỗi cue dùng một bản thu riêng từ project `raw-list_CLEAN_v2.aup4`.

## Nguồn và đoạn cắt

Timecode tính từ đầu clip nguồn trong project. Sample đầu được lấy, sample tại điểm kết thúc thuộc phần sau của bản thu. Cả ba đoạn đều ở 48 kHz, mono.

| Cue | Track và clip nguồn | Đoạn cắt gốc | Dài | Vị trí trong project mới |
|---|---|---|---|---|
| 01 · Resistance / Break | `inox` · `051226_165018_TrMic` | 00:44.920–00:45.530 | 0.610 s | 00:00.000 |
| 02 · Friction / Shift | `paper texture` · `051226_163956_TrMic` | 00:24.100–00:24.880 | 0.780 s | 00:02.500 |
| 03 · Adaptation / Settle | `Breath` · `051226_163700_TrMic` | 00:14.340–00:15.460 | 1.120 s | 00:05.000 |

Trong Audacity, mỗi track **DESIGNED** nằm ngay trên track **RAW** tương ứng và bắt đầu cùng timecode. Mặc định các track RAW được mute. Dùng **Solo** trên track DESIGNED để nghe riêng một cue. Để A/B với RAW, tắt Solo ở DESIGNED, bỏ mute ở RAW rồi Solo track RAW. Ba file trong `Raw Cuts/` giữ nguyên sample nguồn dưới dạng WAV float 32-bit, kể cả peak vượt 0 dBFS đã có trong đoạn inox. Hạ gain của track RAW inox nếu cần nghe ở mức an toàn.

## 01 · Resistance / Break

**Concept.** Cạnh sắc của tiếng inox tạo cảm giác một cấu trúc cứng đang giữ hình rồi bật ra khi lực đủ mạnh. Hai phản xạ ngắn làm phần đuôi gợi nhiều lớp vừa tách khỏi nhau. Cue đặt ở khoảnh khắc bắt đầu tách để người xem cảm nhận được ngưỡng phản kháng.

**Kỹ thuật.** Hạ gain đầu vào **12 dB** để giữ headroom cho các peak float. Đọc lại ở **40.363 kHz** rồi resample về **48 kHz**, tương đương hạ gần **3 bán âm** và kéo dài tiếng. High-pass **135 Hz** và low-pass **4.4 kHz**, hai cực. Cắt **3 dB tại 2.45 kHz, Q 1.4** để giảm độ chói mà vẫn giữ transient. Echo ngắn **34/76 ms**, hệ số decay **0.22/0.09**, in/out gain **1/0.82**. Fade-in **6 ms**, fade-out từ **0.50 s** trong **300 ms**. Gain cuối **−6.139 dB**.

## 02 · Friction / Shift

**Concept.** Tiếng giấy là ma sát trong lúc hình đang dịch chuyển. Các hạt xước nhỏ nối với grain bề mặt và tạo một mức trung gian giữa cú bật của inox và phần thở mềm hơn. Cue phù hợp khi các lớp đang trượt qua nhau hoặc vừa đạt mức tách có thể thấy rõ.

**Kỹ thuật.** High-pass **220 Hz** và low-pass **7.1 kHz**, hai cực. Tăng **4 dB tại 2.3 kHz, Q 0.9** để phần sột soạt rõ hơn. Nén nhẹ với ngưỡng tuyến tính **0.009** (khoảng **−40.9 dBFS**), ratio **2.2:1**, attack **5 ms**, release **75 ms**. Giữ nguyên tốc độ và cao độ. Fade-in **24 ms**, fade-out từ **0.51 s** trong **270 ms**. Gain cuối **+6.678 dB**. Phần đuôi khô giữ cue ngắn và dễ tách khỏi hai cue có echo.

## 03 · Adaptation / Settle

**Concept.** Hơi thở chuyển tác phẩm từ cảm giác vật liệu bị ép sang cảm giác một hệ sống đang tự điều chỉnh. Attack mềm và đuôi lan ngắn phù hợp lúc các lớp khép lại. Cue đặt ở lần bắt đầu ổn định để chuyển từ căng thẳng sang thích nghi.

**Kỹ thuật.** Đọc lại ở **42.763 kHz** và resample về **48 kHz**, tương đương hạ gần **2 bán âm**. High-pass **115 Hz** và low-pass **2.75 kHz**, hai cực. Tăng **2.5 dB tại 920 Hz, Q 0.8** để giữ thân âm khi đã lọc phần cao. Echo **65/123 ms**, decay **0.12/0.06**, in/out gain **1/0.88**. Fade-in **85 ms**, fade-out từ **0.89 s** trong **480 ms**. Gain cuối **+10.907 dB**.

## Đầu ra và quy trình

| Cue | Dài sau xử lý | Peak mục tiêu |
|---|---:|---:|
| Break | 0.801 s | −13 dBFS |
| Shift | 0.780 s | −17 dBFS |
| Settle | 1.380 s | −19 dBFS |

Bản DESIGNED được xuất riêng dạng WAV PCM **24-bit / 48 kHz / mono**. Mức peak tạo thứ bậc từ cú tách rõ nhất đến phần ổn định nhẹ nhất. Đây là peak mẫu, chưa phải cân bằng loudness khi trộn với nhạc nền.

Các chuỗi DSP được render bằng FFmpeg và đặt vào project Audacity mới dưới dạng clip âm thanh. Các hiệu ứng đã nằm trong waveform. Để thay thông số, nhân bản clip RAW rồi xử lý lại theo thứ tự ở trên. Project đã được mở và thử chạy timeline trong Audacity 4. Bộ cue chỉ dành cho Work B và hiện ở giai đoạn bàn giao âm thanh.
