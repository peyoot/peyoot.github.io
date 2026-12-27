# 云服务器的安全检查
许多云服务器供应商会提供付费的安全服务，个人开发者大可不必花这笔冤枉钱，用免费的版本，但要定时检查。
闲置或是很久没登陆的云服务器，即使你没有主动使用，只要公网 IP 和 SSH 端口暴露，就可能已经被扫描、暴力破解或植入后门。建议按“先排查、再加固、后安装”的顺序处理；如果排查发现明显异常，最稳妥的做法是备份数据后重装系统。

一、先查“有没有人进来过”
登录服务器后，按以下顺序快速排查。
```
last -a | head -30          # 最近成功登录记录
sudo lastb -a | head -30         # 最近失败登录记录（需 root）
lastlog                     # 各账户最后登录时间
```
重点看：是否有陌生 IP 登录成功；lastb 中是否出现大量针对 root 的失败尝试（暴力破解痕迹）。可直接把暴力破解的IP加入黑名单。

ubuntu 26.04及其以后版本，为了从根本上解决“2038 年问题”淘汰了旧的 util-linux 登录记录工具。替代工具移到了可选软件包中，所以新系统默认不安装，需要手动补上。
```
sudo apt update
sudo apt install wtmpdb lastlog2 -y
```
安装后，上面last命令就可以用了，它实际上是调用wtmpdb last，lastlog2则可以用来查看所有用户的最后一次登陆。
lastb 命令没有直接的一对一替代品。官方推荐的替代方案是 lslogins 命令的 --failed 选项：
```
sudo lslogins --failed
```
即使禁用密码登陆，仍有一些扫描器会强行发送密码登陆尝试，
```
sudo journalctl -u ssh --since "1 day ago" | grep -E "Failed|Accepted" 
```
这时用Fail2ban来封禁这些IP能节省云服务器的资源。

<details>   
<summary><font size="4"><b>🖧fail2band自动封禁攻击IP</b></font></summary>  
Fail2ban 是一个轻量级守护进程。根据实测，它的常驻内存通常只有十几 MB，即使在 1GB 内存的小型服务器上运行也毫无压力。它的工作方式是定时读取日志、计数、然后调用防火墙规则封禁IP，本身并不监听网络端口，因此 CPU 开销也很低。

为了让它在你的环境中尽可能“轻量”，可以在配置时指定使用 systemd 后端来读取日志，这比默认轮询日志文件的方式更节省 CPU 和 I/O 资源。
```
sudo apt update
sudo apt install fail2ban -y
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local     #jail.local 来覆盖默认设置是更规范的做法。
sudo nano /etc/fail2ban/jail.local
```
要把原来那些默认值删掉，只保留你要覆盖的项，所以新建这样一个也行，找到[DEFAULT]和[sshd]部分，改为：
```
[DEFAULT]
# 白名单：本地回环 + 你的出口网段
ignoreip = 127.0.0.1/8 ::1 101.231.59.0/24


[sshd]
mode = aggressive
backend = systemd
maxretry = 4
findtime = 30m
bantime = 1h
# 启用递增封禁
bantime.increment = true
bantime.factor = 2
bantime.maxtime = 1d

```
启动并验证
```
sudo systemctl enable --now fail2ban (这个可以不要，因为默认安装好后已经开启了)
sudo fail2ban-client reload
sudo fail2ban-client status sshd
或是更完整检查
sudo fail2ban-client status sshd
sudo fail2ban-client get sshd ignoreip
sudo fail2ban-client get sshd maxretry
sudo fail2ban-client get sshd findtime
sudo fail2ban-client get sshd bantime
```
</details>

2、可看当前谁在线、在跑什么：
```
w                           # 当前在线用户及来源 IP
ps auxwwf | grep -v '\['                    # 完整用户空间的进程树  
# CPU 占用最高的 15 个进程
ps -eo pid,ppid,user,%cpu,etime,cmd --sort=-%cpu | head -15
# 内存占用最高的 15 个进程
ps aux --sort=-%mem | head -15
```
3、排查异常时，可看网络连接与监听端口
```
ss -tupan | grep -v 127.0.0.1   # 所有非本地连接
ss -tlpn                         # 监听端口
```
4、再看看看持久化入口（攻击者最喜欢藏的地方）
```
crontab -l
cat /etc/crontab
ls -la /etc/cron.d/ /etc/cron.daily/ /var/spool/cron/crontabs/ 2>/dev/null
cat ~/.ssh/authorized_keys
ls -la /etc/systemd/system/ /lib/systemd/system/ | grep -v "^total"
```
重点：authorized_keys 里有没有你不认识的公钥；cron 任务里有没有 curl、wget 下载脚本或反弹 shell 的命令；systemd 服务里有没有你从未安装过的单元。

5、最后看文件完整性
```
debsums -c 2>/dev/null | head -40        # Ubuntu 包文件校验
find /etc /usr/bin /usr/sbin -mtime -30 -type f 2>/dev/null | head -40
```
这两项几乎没什么输出，其中debsums -c 输出校验失败的文件，说明系统二进制或配置被篡改过。find 找出最近 30 天内被修改的系统文件，如果这段时间你根本没登录过或做过更新，任何修改都值得怀疑。