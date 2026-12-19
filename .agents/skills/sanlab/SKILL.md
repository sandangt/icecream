---
name: sanlab
description: San Lab knowledge fed for agent
---

San Lab is a data center (cluster in the future) that I'm building using hypervisor type 1 architecture with proxmox

(refer to image in `./assets/architecture.png`)

# Network config

- There is interface enp7s0 connect to the physical router of isp
- `enp7s0` is bind to linux bridge `vmbr0`
- `vmbr0`'s subnet is `192.168.1.x/24`, gateway is `192.168.1.1` (which is also the router ip), called `WAN`
- `vmbr1` is linux bridge for internal vms only, its subnet is `10.0.0.0/22`, gateway is `10.0.0.1` (which is pfsense vm), `vmbr1`'s  subnet called `LAN`. This subnet is used for standalone and independent apps, most of them could be public to outside internet with specific domain names for personal use.
- `vmbr2` is linux bridge for internal vms only, its subnet is `10.0.4.0/22`, gateway is `10.0.4.1` (which is pfsense vm). `vmbr2`'s subnet called `LAN2`. this subnet is a kubernetes system, the reason for its existence is for me to learn and practice k8s.
- `vmbr3` is linux bridge for internal vms only, its subnet is `10.0.8.0/22`, gateway is `10.0.8.1` (which is pfsense vm). `vmbr3`'s subnet called `LAN3`. this subnet is a specific business system, backed by kubernetes.
- Promox server's ip in vmbr0 subnet is `192.168.1.221`, able to access internet
- pfsense vm has 4 nics:
  - one connect to `vmbr0` with static ip `192.168.1.222`
  - one connect to `vmbr1` with ip `10.0.0.1`
  - one connect to `vmbr2` with ip `10.0.4.1`
  - one connect to `vmbr3` with ip `10.0.8.1`

# Domain name

- I bough a domain name, `sanlab.zone`
- I created several different VMs that are responsible for different independent applications, each applications has its own subdomain
  e.g.: application to store image and video is `media-store.sanlab.zone`, my porfolio website is `lorem.sanlab.zone`, proxmox health monitor is `health.sanlab.zone` ...
- Steps:
  - Register subdomain in cloudflare
  - Make certification with pfsense's `Acme Certification` plugin
  - Register backend and frontend with pfsense's `HAProxy` plugin
  - Use pfsense's `Dynamic DNS` feature to support cloudflare keep track of IP
- Refer to image in `./assets/cloudflare-record.png` for the details

# Details k8s setup

- LAN2 and LAN3 are subnets dedicated for k8s system (2 different systems)
- In LAN2:
	- There 1 master node (static ip: `10.0.4.11`) and 4 slave nodes (static ip: `10.0.4.21` to `10.0.4.24`)
	- All 5 nodes are proxmox's VMs and installed `talos linux` in them
	- cluster details:
		- control plane endpoint: https://10.0.4.11:6443
    - cluster name: sanlab-k8s
    - dns domain: cluster.local
    - pod subnet: 10.244.0.0/16
    - service subnet: 10.96.0.0/12
    - I installed `metallb` with range: `10.0.6.100` to `10.0.6.149`
- In LAN3:
	- There 1 master node (static ip: `10.0.8.11`) and 4 slave nodes (static ip: `10.0.8.21` to `10.0.8.24`)
	- All 5 nodes are proxmox's VMs and installed `talos linux` in them
	- cluster details:
		- control plane endpoint: https://10.0.8.11:6443
    - cluster name: sanlab-k8s-1
    - dns domain: cluster.local
    - pod subnet: 10.244.0.0/16
    - service subnet: 10.96.0.0/12
    - I installed `metallb` with range: `10.0.10.100` to `10.0.10.149`

# Hardware shopping

| Name                                                                           | Type    | Price (VND) | Quantity | Total          | Note            |
| ------------------------------------------------------------------------------ | ------- | ----------- | -------- | -------------- | --------------- |
| HUANANZHI X99-F8D Plus                                                         | Main    | 3,200,000   | 1        | 3,200,000      |                 |
| CPU Intel Xeon E5-2696v4                                                       | CPU     | 4,500,000   | 2        | 9,000,000      |                 |
| RAM SAMSUNG 32GB DDR4 2133 MHZ ECC                                             | RAM     | 1,600,000   | 4        | 6,400,000      |                 |
| RAM SAMSUNG 32GB DDR4 2133 MHZ ECC                                             | RAM     | 1,600,000   | 4        | 6,400,000      |                 |
| SSD PCIe NVMe M.2 2280 2TB                                                     | Storage | 3,650,000   | 1        | 3,650,000      |                 |
| SSD Kioxia (TOSHIBA) Exceria Plus M.2 PCIe Gen3 x4 BiCS FLASH 1TB              | Storage |             | 1        |                | From old laptop |
| SSD Samsung 850 EVO Plus PCIe NVMe V-NAND 250GB                                | Storage |             | 1        |                | From old laptop |
| GIGABYTE UD850GM 80 Plus Goldselle                                             | UPS     | 3,990,000   | 1        | 3,990,000      |                 |
| VGA Gigabyte RTX 2060 6G GDDR6                                                 | GPU     | 2,863,850   | 1        | 2,863,850      |                 |
| COOLER MASTER ID-Cooling SE-60                                                 | Cooler  | 718,000     | 1        | 718,000        |                 |
| COOLER MASTER ID-Cooling SE 226 XT BLACK                                       | Cooler  | 725,000     | 1        | 725,000        |                 |
| Antec NX290                                                                    | Case    | 750,000     | 1        | 750,000        |                 |
| **SUM**                                                                        |         |             |          | **37,696,850** | **37,696,850**  |
