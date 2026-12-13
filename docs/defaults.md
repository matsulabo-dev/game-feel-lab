# Recommended starting points / 推奨初期値

These values match the lab sliders. They are tuning hypotheses, not benchmarks or universal targets.
Time in **ms** means elapsed milliseconds; **px** means logical game pixels before display scaling.
A value without a physical unit is a count or ratio, as noted in the control.

以下は実験のスライダーの初期値です。汎用の正解ではありません。ms は経過ミリ秒、px は表示拡大前の論理ピクセルです。
単位のない値は、コントロールの説明に従い個数や比率として扱います。

| Experiment / 実験 | Parameter / 項目 | Default / 初期値 | Why / 根拠 |
| --- | --- | --- | --- |
| Coyote time / コヨーテタイム | Ledge grace / 足場を離れた後の猶予 | 100 ms | 100 ms forgives roughly six frames at 60 Hz without giving a long midair window.<br>100msは60Hzで約6フレーム。長い空中猶予を与えず、わずかな押し遅れを救います。 |
| Jump input buffer / ジャンプ入力バッファ | Input memory / 先行入力の保持時間 | 120 ms | 120 ms catches a deliberate early press while limiting stale input to about seven 60 Hz frames.<br>120msなら着地を先読みした入力を拾いつつ、60Hzで約7フレーム前までに抑えられます。 |
| Variable jump height / 可変ジャンプ | Upward speed kept / 離した際に残す上昇速度 | 45 % | 45% retains a little lift after release while making a short tap visibly different from a hold.<br>45%なら離した後も少し浮きつつ、短押しと長押しの高さがはっきり分かれます。 |
| Hitstop / ヒットストップ | World freeze / 世界の停止 | 80 ms | 80 ms is about five frames at 60 Hz: visible on a solid hit without swallowing the recovery. Start at 60–120 ms for pronounced contacts.<br>80 ms は 60 Hz で約5フレーム。強打は読めて、戻り動作も潰れにくい値です。強い接触なら 60〜120 ms を起点に。 |
| Trauma shake / トラウマ式シェイク | Trauma per hit / 一撃で加わる量 | 0.65 | 0.65 yields 42% of the maximum travel before another hit. This leaves room for larger impacts.<br>0.65 の二乗で、単発は最大振幅の約42%。より大きな衝撃との差が残ります。 |
| Trauma shake / トラウマ式シェイク | Trauma decay / 減衰速度 | 2.5 /s | At 2.5/s, a single default hit settles in roughly a quarter second. The squared curve fades sooner than the meter.<br>2.5/s なら初期値の一撃で約0.26秒でゼロに。二乗カーブによって見た目の揺れはそれより早く収まります。 |
| Trauma shake / トラウマ式シェイク | Maximum travel / 最大振幅 | 18 px | 18 px is an upper bound in this 640 px-wide world, not the single-hit offset. Scale down for smaller projected worlds.<br>18 px は幅640 px の世界での上限で、通常の一撃の移動量ではありません。表示世界が狭い場合は縮めます。 |
| Squash & stretch / つぶしと伸ばし | Compression / 圧縮率 | 26 % | 26% reads at small sprite sizes without swallowing the face.<br>26%なら小さい絵でも変化が読め、顔がつぶれすぎません。 |
| Squash & stretch / つぶしと伸ばし | Recovery / 復元時間 | 180 ms | 180 ms leaves time to see a quick rebound without delaying gameplay.<br>180 msなら素早い反動を読め、操作を待たせません。 |
| Easing comparison / イージング比較 | Travel duration / 移動時間 | 580 ms | 580 ms separates the carriers clearly enough to study their timing. Use shorter timing for routine UI.<br>研究用の580 msなら差を目で追えます。頻繁なUI操作では短くします。 |
| Particle burst / パーティクルバースト | Particles per burst / 放出数 | 24 | 24 sparks read as a burst without hiding a small target.<br>24個なら小さい対象を覆い隠さずバーストとわかります。 |
| Particle burst / パーティクルバースト | Launch speed / 初速 | 155 px/s | 155 px/s keeps the default burst near its source.<br>155 px/sなら初期設定では粒子が発生点の近くに収まります。 |
| Particle burst / パーティクルバースト | Maximum life / 最大寿命 | 460 ms | 460 ms clears the stage before a slow follow-up action.<br>460 msなら次の操作をする頃には粒子が消えています。 |
| Knockback / ノックバック | Horizontal impulse / 横方向の初速 | 290 px/s | 290 px/s with this damping gives a visible shove without sending the target across the entire stage.<br>この減衰で 290 px/s なら押された方向が見え、ステージ全体を横切るほどには飛びません。 |
| Knockback / ノックバック | Vertical impulse / 上方向の初速 | 190 px/s | 190 px/s against 1,080 px/s² of gravity gives a compact, readable rise of about 17 px.<br>重力 1,080 px/s² に対して 190 px/s なら約17 px 上がり、短い弧になります。 |
| Damage flash / ダメージフラッシュ | Tint duration / 着色時間 | 110 ms | 110 ms keeps the cue readable after the impact while leaving most of the recovery in the original color.<br>110 ms なら命中直後の合図は見えつつ、硬直の大部分では元の色へ戻れます。 |
| Damage flash / ダメージフラッシュ | Tint strength / 着色の強さ | 55 % | 55% leaves room for plate shading and outlines. Use a colored tint, not a full-white blink.<br>55% なら装甲の陰影や輪郭を残せます。真っ白に点滅させず、色で伝えます。 |
| Anticipation / 予備動作 | Windup time / 予備動作時間 | 115 ms | 115 ms is perceptible yet short enough to stay responsive on a committed move.<br>115 msなら見える長さがあり、出し切るタイプの技でも待ちすぎません。 |
| Anticipation / 予備動作 | Pullback distance / 引き距離 | 28 px | 28 px stands out against a 54 px sled without moving it off the pad.<br>台車の幅54 pxに対して28 pxなら、台座を外れず動きが伝わります。 |
| UI pop & overshoot / UIポップとオーバーシュート | Overshoot / 拡大の行き過ぎ | 12 % | 12% is visible beside a guide while the label remains easy to follow.<br>12%ならガイドとの差が読め、文字も追いやすくなります。 |
| UI pop & overshoot / UIポップとオーバーシュート | Pop duration / 演出時間 | 280 ms | 280 ms allows one readable overshoot and settle.<br>280 msなら1回の弾みと収束を読み取れます。 |

Generated from the registry with `node scripts/generate-defaults.js`.
