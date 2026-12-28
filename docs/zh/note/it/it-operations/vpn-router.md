## 自建网络方案

出口有两种机场：办公室分流专线和海外云服务器。
一、办公室分流专线
办公室分流专线是指已经具备直连海外专线的环境，通常外企办公室有直达海外出口的网络，也有本地的运营商出口，所以可以用分流路由器，根据访问目标自动分流。
实施方案：使用一台双网口的DAL路由器，ETH2接内网，ETH1接公网，WiFi作为LAN，同时支持openvpn和wireguard，其它分支路由器或终端可以连上使用该分流策略。一些单位的境外出口网关禁止访问特定域名，而总部的网络大多没有限制，此时可以用一台总部的虚拟机作为跳板安装MosDNS，开启ECS，使用国内的地点作为IP来让域名根据地域分流。

二、海外云服务器
直接安装一个WireGuard或PVPN


## 境内外分流路由器的服务端和客户端策略

### DAL上的OpenVPN配置

DAL路由器的客户端包括webportal的云服务器，个人VPN客户端，家用NAS或其它需科学上网的电脑等。因此DAL上的VPN服务器也有多种，比如OpenVPN服务器就包括三种，其中个人科学上网用sholan，连上时会把vpn服务器当默认网关，而webportal的客户端连互联网并不走该路由器，用shodigi，仅访问内网资源时才需要使用相关推送的静态路由。

通常在Advance中设置推送的路由，就不需要在客户端配置文件中再设置了, 在DNS中可以用自建的DNS分流服务器，以免被污染。
shodigi：192.168.13.x网段的Advance:
```
--local 公网IP --mssfix 1400 --push "dhcp-option DNS 10.10.8.62" --push "route 10.70.1.0 255.255.255.0" --push "route 10.10.8.0 255.255.255.0"  --push "route 192.168.5.0 255.255.255.0" --push "route 192.168.10.0 255.255.255.0" --push "route 192.168.12.0 255.255.255.0"  --push "route 192.168.14.0 255.255.255.0"  --keepalive 10  120 --client-config-dir /etc/config/scripts/ccd --username-as-common-name --client-to-client

```
sholan: 192.168.14.x网段的Advance:
```
--local 公网IP --push "topology subnet" --push "route-gateway 192.168.14.1" --push "redirect-gateway def1 bypass-dhcp"  --push "dhcp-option DNS 192.168.14.1" --keepalive 10  120 --client-config-dir /etc/config/scripts/ccd --username-as-common-name --client-to-client
```

不论哪种VPN，客户端为了易于辨识，采用下面这些用户命名策略：
vpn名称_位置_IP_用途/系统/机器，比如sholan_home_ip40_nas，或是wireguard1_qcloud_ip171_web，showan_hpk_ip249_u24 。

在用的客户端，一般已经在分流路由器的用户组上。如果是用DAL路由器，则在Authentication>Users下已经创建过用户了。对于新的客户端，按上面的命名原则创建，OpenVPN分配到OVPN用户组，并在路由器的文件系统/etc/config/scripts/ccd中存放一个以用户名命名的文件，内容为推送给客户端的固定IP:
```
ifconfig-push 192.168.14.251 255.255.255.0
```
旧有的命名仍有效，不过到期时应逐步用最新的客户端名称替换。

#### Ubuntu客户端配置
Ubuntu 26.04需要安装的包：
```
sudo apt install openvpn openvpn-systemd-resolved
sudo apt install inetutils-traceroute
```
从DAL下载的对应VPN服务器的VPN客户端配置文件，然后上传到目标ubuntu机器的用户目录，把server IP改为对应VPN服务器的公网IP，
data-ciphers更改轻量的：AES-128-GCM
```
data-ciphers AES-128-GCM
--mssfix 1400  #根据VPN服务器是否有这项来添加
```
并在最后添加auth-user-pass之后的内容，含passfile：
```
#authentication
auth-user-pass passfile

mute 20
script-security 2
up /etc/openvpn/update-systemd-resolved
down /etc/openvpn/update-systemd-resolved
```
把客户端配置文件重命名为<用户名>.conf，然后移到/etc/openvpn/client/目录下，并同时创建密码文件passfile，一行用户名，一行密码。
统一新密码为一点也不介意车牌房号
配置成开机启动
```
sudo systemctl enable --now openvpn-client@<用户名>
```
<details>   
<summary><font size="4"><b>🖧路由也可在客户端配置</b></font></summary>
上面通过服务器push来推送走VPN的子网路由，如果VPN服务器没推送时，也可单独在客户端配置，参考如下

同样是添加下面这些内容，去除route前的注释即可：
```
auth-user-pass passfile
#由于服务器有推送时，下面这三条就不用重复设置了
#route 192.168.12.0 255.255.252.0 vpn_gateway_ip
#route 10.70.0.0 255.255.0.0 vpn_gateway_ip
#route 10.10.8.0 255.255.255.0 vpn_gateway_ip

mute 20
script-security 2 
up /etc/openvpn/update-systemd-resolved
down /etc/openvpn/update-systemd-resolved
```
</details>

#### windows客户端配置
参考如下:
```
#general
client
topology subnet
resolv-retry infinite
nobind
persist-key
persist-tun
remote-cert-tls server
data-ciphers AES-128-GCM
mssfix 1400
# connection settings
dev tun
proto udp
remote 公网IP 11194
<ca>
-----BEGIN CERTIFICATE-----
...
Cth6KBw=
-----END CERTIFICATE-----
</ca>

#authentication
auth-user-pass
```
连接时输入正确的密码即可