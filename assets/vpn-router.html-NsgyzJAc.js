import{_ as i,r as s,o as a,c as d,a as e,e as l,w as r,d as o,b as n}from"./app-BShfGf6F.js";const u={},c=n(`<h2 id="自建网络方案" tabindex="-1"><a class="header-anchor" href="#自建网络方案"><span>自建网络方案</span></a></h2><p>出口有两种机场：办公室分流专线和海外云服务器。 一、办公室分流专线 办公室分流专线是指已经具备直连海外专线的环境，通常外企办公室有直达海外出口的网络，也有本地的运营商出口，所以可以用分流路由器，根据访问目标自动分流。 实施方案：使用一台双网口的DAL路由器，ETH2接内网，ETH1接公网，WiFi作为LAN，同时支持openvpn和wireguard，其它分支路由器或终端可以连上使用该分流策略。一些单位的境外出口网关禁止访问特定域名，而总部的网络大多没有限制，此时可以用一台总部的虚拟机作为跳板安装MosDNS，开启ECS，使用国内的地点作为IP来让域名根据地域分流。</p><p>二、海外云服务器 直接安装一个WireGuard或PVPN</p><h2 id="境内外分流路由器的服务端和客户端策略" tabindex="-1"><a class="header-anchor" href="#境内外分流路由器的服务端和客户端策略"><span>境内外分流路由器的服务端和客户端策略</span></a></h2><h3 id="dal上的openvpn配置" tabindex="-1"><a class="header-anchor" href="#dal上的openvpn配置"><span>DAL上的OpenVPN配置</span></a></h3><p>DAL路由器的客户端包括webportal的云服务器，个人VPN客户端，家用NAS或其它需科学上网的电脑等。因此DAL上的VPN服务器也有多种，比如OpenVPN服务器就包括三种，其中个人科学上网用sholan，连上时会把vpn服务器当默认网关，而webportal的客户端连互联网并不走该路由器，用shodigi，仅访问内网资源时才需要使用相关推送的静态路由。</p><p>通常在Advance中设置推送的路由，就不需要在客户端配置文件中再设置了, 在DNS中可以用自建的DNS分流服务器，以免被污染。 shodigi：192.168.13.x网段的Advance:</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>--local 公网IP --mssfix 1400 --push &quot;dhcp-option DNS 10.10.8.62&quot; --push &quot;route 10.70.1.0 255.255.255.0&quot; --push &quot;route 10.10.8.0 255.255.255.0&quot;  --push &quot;route 192.168.5.0 255.255.255.0&quot; --push &quot;route 192.168.10.0 255.255.255.0&quot; --push &quot;route 192.168.12.0 255.255.255.0&quot;  --push &quot;route 192.168.14.0 255.255.255.0&quot;  --keepalive 10  120 --client-config-dir /etc/config/scripts/ccd --username-as-common-name --client-to-client

</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div><div class="line-number"></div></div></div><p>sholan: 192.168.14.x网段的Advance:</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>--local 公网IP --push &quot;topology subnet&quot; --push &quot;route-gateway 192.168.14.1&quot; --push &quot;redirect-gateway def1 bypass-dhcp&quot;  --push &quot;dhcp-option DNS 192.168.14.1&quot; --keepalive 10  120 --client-config-dir /etc/config/scripts/ccd --username-as-common-name --client-to-client
</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div></div></div><p>不论哪种VPN，客户端为了易于辨识，采用下面这些用户命名策略： vpn名称_位置_IP_用途/系统/机器，比如sholan_home_ip40_nas，或是wireguard1_qcloud_ip171_web，showan_hpk_ip249_u24 。</p><p>在用的客户端，一般已经在分流路由器的用户组上。如果是用DAL路由器，则在Authentication&gt;Users下已经创建过用户了。对于新的客户端，按上面的命名原则创建，OpenVPN分配到OVPN用户组，并在路由器的文件系统/etc/config/scripts/ccd中存放一个以用户名命名的文件，内容为推送给客户端的固定IP:</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>ifconfig-push 192.168.14.251 255.255.255.0
</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div></div></div><p>旧有的命名仍有效，不过到期时应逐步用最新的客户端名称替换。</p><h4 id="ubuntu客户端配置" tabindex="-1"><a class="header-anchor" href="#ubuntu客户端配置"><span>Ubuntu客户端配置</span></a></h4><p>Ubuntu 26.04需要安装的包：</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>sudo apt install openvpn openvpn-systemd-resolved
sudo apt install inetutils-traceroute
</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div><div class="line-number"></div></div></div><p>从DAL下载的对应VPN服务器的VPN客户端配置文件，然后上传到目标ubuntu机器的用户目录，把server IP改为对应VPN服务器的公网IP， data-ciphers更改轻量的：AES-128-GCM</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>data-ciphers AES-128-GCM
--mssfix 1400  #根据VPN服务器是否有这项来添加
</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div><div class="line-number"></div></div></div><p>并在最后添加auth-user-pass之后的内容，含passfile：</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>#authentication
auth-user-pass passfile

mute 20
script-security 2
up /etc/openvpn/update-systemd-resolved
down /etc/openvpn/update-systemd-resolved
</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div></div></div><p>把客户端配置文件重命名为&lt;用户名&gt;.conf，然后移到/etc/openvpn/client/目录下，并同时创建密码文件passfile，一行用户名，一行密码。 统一新密码为一点也不介意车牌房号 配置成开机启动</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>sudo systemctl enable --now openvpn-client@&lt;用户名&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div></div></div>`,23),p=e("b",null,"🖧路由也可在客户端配置",-1),v=n(`<p>同样是添加下面这些内容，去除route前的注释即可：</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>auth-user-pass passfile
#由于服务器有推送时，下面这三条就不用重复设置了
#route 192.168.12.0 255.255.252.0 vpn_gateway_ip
#route 10.70.0.0 255.255.0.0 vpn_gateway_ip
#route 10.10.8.0 255.255.255.0 vpn_gateway_ip

mute 20
script-security 2 
up /etc/openvpn/update-systemd-resolved
down /etc/openvpn/update-systemd-resolved
</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div></div></div>`,2),m=n(`<h4 id="windows客户端配置" tabindex="-1"><a class="header-anchor" href="#windows客户端配置"><span>windows客户端配置</span></a></h4><p>参考如下:</p><div class="language-text line-numbers-mode" data-ext="text" data-title="text"><pre class="language-text"><code>#general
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
&lt;ca&gt;
-----BEGIN CERTIFICATE-----
...
Cth6KBw=
-----END CERTIFICATE-----
&lt;/ca&gt;

#authentication
auth-user-pass
</code></pre><div class="line-numbers" aria-hidden="true"><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div><div class="line-number"></div></div></div><p>连接时输入正确的密码即可</p>`,4);function h(b,g){const t=s("font");return a(),d("div",null,[c,e("details",null,[e("summary",null,[l(t,{size:"4"},{default:r(()=>[p]),_:1})]),o(" 上面通过服务器push来推送走VPN的子网路由，如果VPN服务器没推送时，也可单独在客户端配置，参考如下 "),v]),m])}const _=i(u,[["render",h],["__file","vpn-router.html.vue"]]),f=JSON.parse('{"path":"/zh/note/it/it-operations/vpn-router.html","title":"","lang":"zh-CN","frontmatter":{"description":"自建网络方案 出口有两种机场：办公室分流专线和海外云服务器。 一、办公室分流专线 办公室分流专线是指已经具备直连海外专线的环境，通常外企办公室有直达海外出口的网络，也有本地的运营商出口，所以可以用分流路由器，根据访问目标自动分流。 实施方案：使用一台双网口的DAL路由器，ETH2接内网，ETH1接公网，WiFi作为LAN，同时支持openvpn和wir...","head":[["meta",{"property":"og:url","content":"https://peyoot.github.io/zh/note/it/it-operations/vpn-router.html"}],["meta",{"property":"og:description","content":"自建网络方案 出口有两种机场：办公室分流专线和海外云服务器。 一、办公室分流专线 办公室分流专线是指已经具备直连海外专线的环境，通常外企办公室有直达海外出口的网络，也有本地的运营商出口，所以可以用分流路由器，根据访问目标自动分流。 实施方案：使用一台双网口的DAL路由器，ETH2接内网，ETH1接公网，WiFi作为LAN，同时支持openvpn和wir..."}],["meta",{"property":"og:type","content":"article"}],["meta",{"property":"og:locale","content":"zh-CN"}],["script",{"type":"application/ld+json"},"{\\"@context\\":\\"https://schema.org\\",\\"@type\\":\\"Article\\",\\"headline\\":\\"\\",\\"image\\":[\\"\\"],\\"dateModified\\":null,\\"author\\":[]}"]]},"headers":[{"level":2,"title":"自建网络方案","slug":"自建网络方案","link":"#自建网络方案","children":[]},{"level":2,"title":"境内外分流路由器的服务端和客户端策略","slug":"境内外分流路由器的服务端和客户端策略","link":"#境内外分流路由器的服务端和客户端策略","children":[{"level":3,"title":"DAL上的OpenVPN配置","slug":"dal上的openvpn配置","link":"#dal上的openvpn配置","children":[]}]}],"git":{},"autoDesc":true,"filePathRelative":"zh/note/it/it-operations/vpn-router.md"}');export{_ as comp,f as data};
