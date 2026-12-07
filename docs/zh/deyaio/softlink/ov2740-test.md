## 带OV2740驱动的镜像测试

## 测试镜像：dey-image-lvgl-wayland-ccmp25-dvk-20261207101449.installer.zip
首次刷完后，默认还是用开发板的dtb，需手动把fdt_file改为ccmp25-softlink.dtb
```
#uboot下
setenv fdt_file ccmp25-softlink.dtb
saveenv
#或linux下
fw_setenv fdt_file ccmp25-softlink.dtb
```

## 上电记录
相关fail已经消失，取而代之的是successful，所以驱动探测成功
```
root@ccmp25-dvk:~# dmesg |grep -i ov2740
[    0.054851] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.055068] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36
[    0.056866] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.057047] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36
[    0.058532] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.059882] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.060008] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36
[    0.374597] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36
[    0.374753] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    9.470681] ov2740 0-0036: OV2740 detected, chip id = 0x002740
[    9.471010] Modules linked in: ov2740(+) stm32_cryp crypto_engine stm32_crc32 optee_rng nfnetlink
[    9.471314]  ov2740_power_off+0x20/0x64 [ov2740]
[    9.471341]  ov2740_pm_suspend+0x14/0x24 [ov2740]
[    9.471424]  ov2740_probe+0x580/0x6a8 [ov2740]
[    9.471574]  ov2740_i2c_driver_init+0x20/0x1000 [ov2740]
[    9.471802] Modules linked in: ov2740(+) stm32_cryp crypto_engine stm32_crc32 optee_rng nfnetlink
[    9.472093]  ov2740_power_off+0x28/0x64 [ov2740]
[    9.472114]  ov2740_pm_suspend+0x14/0x24 [ov2740]
[    9.472196]  ov2740_probe+0x580/0x6a8 [ov2740]
[    9.472340]  ov2740_i2c_driver_init+0x20/0x1000 [ov2740]
[    9.472584] Modules linked in: ov2740(+) stm32_cryp crypto_engine stm32_crc32 optee_rng nfnetlink
[    9.472869]  ov2740_power_off+0x54/0x64 [ov2740]
[    9.472891]  ov2740_pm_suspend+0x14/0x24 [ov2740]
[    9.472973]  ov2740_probe+0x580/0x6a8 [ov2740]
[    9.473115]  ov2740_i2c_driver_init+0x20/0x1000 [ov2740]
[    9.475629] ov2740 0-0036: OV2740 V2 MIPI CSI-2 camera driver probed successfully
root@ccmp25-dvk:~#

root@ccmp25-dvk:~# lsmod
Module                  Size  Used by
hci_uart               49152  0
btbcm                  24576  1 hci_uart
brcmfmac_cyw           12288  0
brcmfmac              380928  1 brcmfmac_cyw
brcmutil               16384  1 brcmfmac
galcore               380928  5
stm32_dcmipp           81920  0
stm32_csi              20480  1
stm32_lptimer          12288  0
ov2740                 16384  1
stm32_cryp             36864  1
crypto_engine          24576  1 stm32_cryp
stm32_crc32            16384  2
optee_rng              12288  0
nfnetlink              20480  1
root@ccmp25-dvk:~#

```
驱动成功被探测到，并且并加载成功。
更多判断驱动加载情况的命令
```

root@ccmp25-dvk:~# dmesg | grep -iE "ov2740|csi|dcmipp"
[    0.054851] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.055041] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/dcmipp@48030000
[    0.055068] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36
[    0.055123] /soc@0/bus@42080000/dcmipp@48030000: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.056866] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.057020] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/dcmipp@48030000
[    0.057047] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36
[    0.057101] /soc@0/bus@42080000/dcmipp@48030000: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.058532] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.059882] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.059972] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/dcmipp@48030000
[    0.060008] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36
[    0.060307] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/dcmipp@48030000
[    0.060412] /soc@0/bus@42080000/dcmipp@48030000: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    0.076619] SCSI subsystem initialized
[    0.151775] Block layer SCSI generic (bsg) driver version 0.4 loaded (major 244)
[    0.374597] /soc@0/bus@42080000/csi@48020000: Fixed dependency cycle(s) with /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36
[    0.374753] /soc@0/bus@42080000/i2c@40120000/ov2740_mipi@36: Fixed dependency cycle(s) with /soc@0/bus@42080000/csi@48020000
[    9.470681] ov2740 0-0036: OV2740 detected, chip id = 0x002740
[    9.471010] Modules linked in: ov2740(+) stm32_cryp crypto_engine stm32_crc32 optee_rng nfnetlink
[    9.471314]  ov2740_power_off+0x20/0x64 [ov2740]
[    9.471341]  ov2740_pm_suspend+0x14/0x24 [ov2740]
[    9.471424]  ov2740_probe+0x580/0x6a8 [ov2740]
[    9.471574]  ov2740_i2c_driver_init+0x20/0x1000 [ov2740]
[    9.471802] Modules linked in: ov2740(+) stm32_cryp crypto_engine stm32_crc32 optee_rng nfnetlink
[    9.472093]  ov2740_power_off+0x28/0x64 [ov2740]
[    9.472114]  ov2740_pm_suspend+0x14/0x24 [ov2740]
[    9.472196]  ov2740_probe+0x580/0x6a8 [ov2740]
[    9.472340]  ov2740_i2c_driver_init+0x20/0x1000 [ov2740]
[    9.472584] Modules linked in: ov2740(+) stm32_cryp crypto_engine stm32_crc32 optee_rng nfnetlink
[    9.472869]  ov2740_power_off+0x54/0x64 [ov2740]
[    9.472891]  ov2740_pm_suspend+0x14/0x24 [ov2740]
[    9.472973]  ov2740_probe+0x580/0x6a8 [ov2740]
[    9.473115]  ov2740_i2c_driver_init+0x20/0x1000 [ov2740]
[    9.475629] ov2740 0-0036: OV2740 V2 MIPI CSI-2 camera driver probed successfully
[    9.897167] stm32-csi 48020000.csi: Probed CSI with 2 lanes
[    9.928978] dcmipp 48030000.dcmipp: Probe done
root@ccmp25-dvk:~# ls /dev/v4l-subdev* /dev/media* /dev/video*
/dev/media0       /dev/v4l-subdev0  /dev/v4l-subdev3  /dev/v4l-subdev6  /dev/video1       /dev/video4
/dev/media1       /dev/v4l-subdev1  /dev/v4l-subdev4  /dev/v4l-subdev7  /dev/video2       /dev/video5
/dev/media2       /dev/v4l-subdev2  /dev/v4l-subdev5  /dev/video0       /dev/video3       /dev/video6
root@ccmp25-dvk:~# i2cdetect -y 0   # 驱动绑定后地址 0x36 会显示 UU
     0  1  2  3  4  5  6  7  8  9  a  b  c  d  e  f
00:          -- -- -- -- -- -- -- -- -- -- -- -- --
10: -- -- -- -- -- -- -- -- -- -- -- -- -- -- -- --
20: -- 21 -- -- -- -- -- -- -- -- -- -- -- -- -- --
30: -- -- -- -- -- -- UU -- -- -- -- -- -- -- -- --
40: -- -- -- -- -- -- -- -- -- -- -- -- -- -- -- --
50: -- -- UU -- -- -- -- -- -- -- -- -- -- -- -- --
60: -- -- -- -- -- -- -- -- -- -- -- -- -- -- -- --
70: -- -- -- -- -- -- -- --
root@ccmp25-dvk:~#

```
找出设备描述符

```
root@ccmp25-dvk:~# for m in /dev/media*; do echo "== $m"; media-ctl -d $m -p 2>/dev/null | sed -n 1,6p; done
== /dev/media0
Media controller API version 6.6.116

Media device information
------------------------
driver          hantro-vpu
model           hantro-vpu
== /dev/media1
Media controller API version 6.6.116

Media device information
------------------------
driver          hantro-vpu
model           hantro-vpu
== /dev/media2
Media controller API version 6.6.116

Media device information
------------------------
driver          dcmipp
model           DCMIPP MDEV
root@ccmp25-dvk:~# media-ctl -d /dev/media2 -p
Media controller API version 6.6.116

Media device information
------------------------
driver          dcmipp
model           DCMIPP MDEV
serial
bus info        platform:48030000.dcmipp
hw revision     0x30
driver version  6.6.116

Device topology
- entity 1: dcmipp_input (4 pads, 5 links, 3 routes)
            type V4L2 subdev subtype Unknown flags 0
            device node name /dev/v4l-subdev0
        routes:
                0/0 -> 1/0 [ACTIVE]
                0/0 -> 2/0 [ACTIVE]
                0/0 -> 3/0 [ACTIVE]
        pad0: Sink
                [stream:0 fmt:RGB565_2X8_LE/640x480 field:none colorspace:rec709]
                <- "dcmipp_tpg":0 []
                <- "48020000.csi":1 [ENABLED]
        pad1: Source
                [stream:0 fmt:RGB565_2X8_LE/640x480 field:none colorspace:rec709]
                -> "dcmipp_dump_postproc":0 []
        pad2: Source
                [stream:0 fmt:RGB565_2X8_LE/640x480 field:none colorspace:rec709]
                -> "dcmipp_main_isp":0 []
        pad3: Source
                [stream:0 fmt:RGB565_2X8_LE/640x480 field:none colorspace:rec709]
                -> "dcmipp_aux_postproc":0 []

- entity 6: dcmipp_dump_postproc (2 pads, 2 links, 0 routes)
            type V4L2 subdev subtype Unknown flags 0
            device node name /dev/v4l-subdev1
        pad0: Sink
                [stream:0 fmt:RGB565_2X8_LE/640x480 field:none colorspace:rec709
                 compose.bounds:(0,0)/640x480
                 compose:(0,0)/640x480]
                <- "dcmipp_input":1 []
        pad1: Source
                [stream:0 fmt:RGB565_2X8_LE/640x480 field:none colorspace:rec709
                 crop.bounds:(0,0)/640x480
                 crop:(0,0)/640x480]
                -> "dcmipp_dump_capture":0 [ENABLED,IMMUTABLE]

- entity 9: dcmipp_dump_capture (1 pad, 1 link)
            type Node subtype V4L flags 0
            device node name /dev/video2
        pad0: Sink
                <- "dcmipp_dump_postproc":1 [ENABLED,IMMUTABLE]

- entity 13: dcmipp_main_isp (4 pads, 5 links, 0 routes)
             type V4L2 subdev subtype Unknown flags 0
             device node name /dev/v4l-subdev2
        pad0: Sink
                [stream:0 fmt:RGB565_2X8_LE/640x480 field:none colorspace:rec709
                 crop.bounds:(0,0)/640x480
                 crop:(0,0)/0x0
                 compose.bounds:(0,0)/0x0
                 compose:(0,0)/0x0]
                <- "dcmipp_input":2 []
        pad1: Source
                [stream:0 fmt:RGB888_1X24/640x480 field:none colorspace:rec709]
                -> "dcmipp_main_postproc":0 [ENABLED,IMMUTABLE]
                -> "dcmipp_aux_postproc":0 []
        pad2: Sink
                [stream:0 fmt:unknown/0x0]
                <- "dcmipp_main_isp_params_output":0 [ENABLED,IMMUTABLE]
        pad3: Source
                [stream:0 fmt:unknown/0x0]
                -> "dcmipp_main_isp_stat_capture":0 [ENABLED,IMMUTABLE]

- entity 18: dcmipp_main_postproc (2 pads, 2 links, 0 routes)
             type V4L2 subdev subtype Unknown flags 0
             device node name /dev/v4l-subdev3
        pad0: Sink
                [stream:0 fmt:RGB888_1X24/640x480@1/30 field:none colorspace:rec709
                 crop.bounds:(0,0)/640x480
                 crop:(0,0)/640x480
                 compose.bounds:(0,0)/640x480
                 compose:(0,0)/640x480]
                <- "dcmipp_main_isp":1 [ENABLED,IMMUTABLE]
        pad1: Source
                [stream:0 fmt:RGB888_1X24/640x480@1/30 field:none colorspace:rec709]
                -> "dcmipp_main_capture":0 [ENABLED,IMMUTABLE]

- entity 21: dcmipp_main_capture (1 pad, 1 link)
             type Node subtype V4L flags 0
             device node name /dev/video3
        pad0: Sink
                <- "dcmipp_main_postproc":1 [ENABLED,IMMUTABLE]

- entity 25: dcmipp_aux_postproc (2 pads, 3 links, 0 routes)
             type V4L2 subdev subtype Unknown flags 0
             device node name /dev/v4l-subdev4
        pad0: Sink
                [stream:0 fmt:RGB888_1X24/640x480@1/30 field:none colorspace:rec709
                 crop.bounds:(0,0)/640x480
                 crop:(0,0)/640x480
                 compose.bounds:(0,0)/640x480
                 compose:(0,0)/640x480]
                <- "dcmipp_input":3 []
                <- "dcmipp_main_isp":1 []
        pad1: Source
                [stream:0 fmt:RGB888_1X24/640x480@1/30 field:none colorspace:rec709]
                -> "dcmipp_aux_capture":0 [ENABLED,IMMUTABLE]

- entity 28: dcmipp_aux_capture (1 pad, 1 link)
             type Node subtype V4L flags 0
             device node name /dev/video4
        pad0: Sink
                <- "dcmipp_aux_postproc":1 [ENABLED,IMMUTABLE]

- entity 32: dcmipp_main_isp_stat_capture (1 pad, 1 link)
             type Node subtype V4L flags 0
             device node name /dev/video5
        pad0: Sink
                <- "dcmipp_main_isp":3 [ENABLED,IMMUTABLE]

- entity 36: dcmipp_main_isp_params_output (1 pad, 1 link)
             type Node subtype V4L flags 0
             device node name /dev/video6
        pad0: Source
                -> "dcmipp_main_isp":2 [ENABLED,IMMUTABLE]

- entity 40: dcmipp_tpg (1 pad, 1 link, 0 routes)
             type V4L2 subdev subtype Sensor flags 0
             device node name /dev/v4l-subdev5
        pad0: Source
                [stream:0 fmt:RGB565_1X16/640x480 field:none colorspace:rec709]
                -> "dcmipp_input":0 []

- entity 64: 48020000.csi (2 pads, 2 links, 1 route)
             type V4L2 subdev subtype Unknown flags 0
             device node name /dev/v4l-subdev6
        routes:
                0/0 -> 1/0 [ACTIVE]
        pad0: Sink
                [stream:0 fmt:RGB565_1X16/640x480 field:none colorspace:rec709]
                <- "ov2740 0-0036":0 [ENABLED,IMMUTABLE]
        pad1: Source
                [stream:0 fmt:RGB565_1X16/640x480 field:none colorspace:rec709]
                -> "dcmipp_input":0 [ENABLED]

- entity 69: ov2740 0-0036 (1 pad, 1 link, 0 routes)
             type V4L2 subdev subtype Sensor flags 0
             device node name /dev/v4l-subdev7
        pad0: Source
                [stream:0 fmt:SGRBG10_1X10/1932x1092 field:none colorspace:raw xfer:none]
                -> "48020000.csi":0 [ENABLED,IMMUTABLE]

root@ccmp25-dvk:~#

```
下一步测试:

找到 dcmipp 的媒体节点后(下面用 $M 代替,例如 /dev/media2):

```
M=/dev/media2                                    # 换成你实际找到的
media-ctl -d $M -p                               # 看拓扑,确认 sensor→csi→dcmipp 的 link 都是 ENABLED
SUB=$(media-ctl -d $M -e "ov2740 0-0036")
v4l2-ctl -d $SUB -l                              # 应看到 link_frequency/pixel_rate/exposure/gain/test_pattern
v4l2-ctl -d $SUB --list-subdev-mbus-codes 0      # 应为 SGRBG10_1X10
```

实际返回结果：
```
root@ccmp25-dvk:~# M=/dev/media2
root@ccmp25-dvk:~# SUB=$(media-ctl -d $M -e "ov2740 0-0036")
root@ccmp25-dvk:~# v4l2-ctl -d $SUB -l

User Controls

                       exposure 0x00980911 (int)    : min=4 max=2178 step=1 default=2178 value=2178

Image Source Controls

              vertical_blanking 0x009e0901 (int)    : min=28 max=31675 step=1 default=1094 value=1094
            horizontal_blanking 0x009e0902 (int)    : min=228 max=228 step=1 default=228 value=228 flags=read-only
                  analogue_gain 0x009e0903 (int)    : min=128 max=1983 step=1 default=128 value=128

Image Processing Controls

                 link_frequency 0x009f0901 (intmenu): min=0 max=0 default=0 value=0 (360000000 0x15752a00) flags=read-only
                     pixel_rate 0x009f0902 (int64)  : min=144000000 max=144000000 step=1 default=144000000 value=144000000 flags=read-only
                   test_pattern 0x009f0903 (menu)   : min=0 max=4 default=0 value=0 (Disabled)
                   digital_gain 0x009f0905 (int)    : min=1024 max=4095 step=1 default=1024 value=1024
root@ccmp25-dvk:~# v4l2-ctl -d $SUB --list-subdev-mbus-codes 0
ioctl: VIDIOC_SUBDEV_ENUM_MBUS_CODE (pad=0,stream=0)
        0x300a: MEDIA_BUS_FMT_SGRBG10_1X10
root@ccmp25-dvk:~#

```
拓扑已经通了,先确认几点:

链路 ov2740 0-0036 → 48020000.csi → dcmipp_input 都是 ENABLED。
传感器 pad 是 SGRBG10_1X10/1932x1092。
控件完整:link_frequency=360000000(只读)、pixel_rate、test_pattern 都在,说明 control 初始化的修复生效了。

电源和复位线在原理图上固定偏置的话,regulator/GPIO 相关的告警确实只是日志噪音,不影响功能,先不处理没问题。只有那个 clk 重复 disable 的 WARN 是软件层面的失衡,不过只要后面开流正常也只是噪音,不影响本次测试,等跑通后再顺手修也来得及。

需要配置的地方

目前的问题在于:csi 和 dcmipp 各 pad 还是默认的 RGB565/640x480,要逐个改成传感器的格式;而且 dcmipp_input:1 → dcmipp_dump_postproc:0 这条链路现在是禁用([]),要手动启用。dump 通道(/dev/video2)是不经过 ISP 的原始通道,最适合先验证 test pattern。

写了两个文件:一个自动配管线并抓帧,一个把抓到的 raw 转成能看的 PNG 并做条带统计。
存放在：1207固件目录中：
执行结果：

```
root@ccmp25-dvk:~# ./ov2740_test.sh 1 5
sensor subdev : /dev/v4l-subdev7
dump capture  : /dev/video2
== 1. 启用 dcmipp_input -> dump_postproc 链路
== 2. 沿路设置格式 (SGRBG10_1X10/1932x1092)
== 3. 拓扑确认(只看相关实体)
- entity 1: dcmipp_input (4 pads, 5 links, 3 routes)
                <- "48020000.csi":1 [ENABLED]
                -> "dcmipp_dump_postproc":0 [ENABLED]
- entity 6: dcmipp_dump_postproc (2 pads, 2 links, 0 routes)
                <- "dcmipp_input":1 [ENABLED]
                -> "dcmipp_dump_capture":0 [ENABLED,IMMUTABLE]
- entity 9: dcmipp_dump_capture (1 pad, 1 link)
                <- "dcmipp_dump_postproc":1 [ENABLED,IMMUTABLE]
                <- "dcmipp_input":2 []
                <- "dcmipp_input":3 []
                -> "dcmipp_input":0 []
- entity 64: 48020000.csi (2 pads, 2 links, 1 route)
                <- "ov2740 0-0036":0 [ENABLED,IMMUTABLE]
                -> "dcmipp_input":0 [ENABLED]
- entity 69: ov2740 0-0036 (1 pad, 1 link, 0 routes)
                -> "48020000.csi":0 [ENABLED,IMMUTABLE]
== 4. 设置 test_pattern=1
== 5. 设置并读回 capture 格式
ioctl: VIDIOC_ENUM_FMT
        Type: Video Capture

        [0]: 'RGBP' (16-bit RGB 5-6-5)
        [1]: 'RGB3' (24-bit RGB 8-8-8)
        [2]: 'YUYV' (YUYV 4:2:2)
        [3]: 'YVYU' (YVYU 4:2:2)
        [4]: 'UYVY' (UYVY 4:2:2)
        [5]: 'VYUY' (VYUY 4:2:2)
        [6]: 'GREY' (8-bit Greyscale)
        [7]: 'Y10 ' (10-bit Greyscale)
        [8]: 'Y12 ' (12-bit Greyscale)
        [9]: 'Y14 ' (14-bit Greyscale)
        [10]: 'BA81' (8-bit Bayer BGBG/GRGR)
        [11]: 'GBRG' (8-bit Bayer GBGB/RGRG)
        [12]: 'GRBG' (8-bit Bayer GRGR/BGBG)
        [13]: 'RGGB' (8-bit Bayer RGRG/GBGB)
        [14]: 'BG10' (10-bit Bayer BGBG/GRGR)
        [15]: 'GB10' (10-bit Bayer GBGB/RGRG)
        [16]: 'BA10' (10-bit Bayer GRGR/BGBG)
        [17]: 'RG10' (10-bit Bayer RGRG/GBGB)
        [18]: 'BG12' (12-bit Bayer BGBG/GRGR)
        [19]: 'GB12' (12-bit Bayer GBGB/RGRG)
        [20]: 'BA12' (12-bit Bayer GRGR/BGBG)
        [21]: 'RG12' (12-bit Bayer RGRG/GBGB)
        [22]: 'BG14' (14-bit Bayer BGBG/GRGR)
        [23]: 'GB14' (14-bit Bayer GBGB/RGRG)
        [24]: 'GR14' (14-bit Bayer GRGR/BGBG)
        [25]: 'RG14' (14-bit Bayer RGRG/GBGB)
        [26]: 'JPEG' (JFIF JPEG, compressed)
Format Video Capture:
        Width/Height      : 1932/1092
        Pixel Format      : 'BA10' (10-bit Bayer GRGR/BGBG)
        Field             : None
        Bytes per Line    : 3864
        Size Image        : 4219488
        Colorspace        : Rec. 709
        Transfer Function : Default (maps to Rec. 709)
        YCbCr/HSV Encoding: Default (maps to Rec. 709)
        Quantization      : Default (maps to Full Range)
        Flags             :
== 6. 抓 5 帧 -> /tmp/raw.bin
<<<<<
v4l2-ctl 返回码: 0
-rw-r--r--    1 root     root      21097440 Jun 26 12:03 /tmp/raw.bin
== 7. 抓帧期间的内核日志
[  183.069795] ov2740 0-0036: OV2740 detected, chip id = 0x002740
root@ccmp25-dvk:~#

```
得到raw.bin， 上传到249服务器用另一脚本分析,/tmp/raw.bin 拷到 PC,用之前的 raw10_view.py(板子上读回的格式 bytesperline=3864 / sizeimage=4219488,和默认值一致,不用额外传参):

```
python3 raw10_view.py raw.bin 1932 1092
```
会得到png