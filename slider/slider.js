const _FOLDER 	= './pool/';
const _WAITTIME	= 3000;
const _PREV 		= 0;
const _STOP 		= 1;
const _LOOP 		= 2;
const _NEXT 		= 3;

class SLIDER {
	constructor() {		
		this.files = [
			'ufo-01.jpg', 'okr_flasche.jpg', 'okr_treppe.jpg', 'ralley.jpg', 'milchweg-99.jpg', 'pilz-01.jpg', 'glaskugel.jpg',
			'aida_handtuch.jpg', '160102_Querbeet_21.jpg', '160102_Querbeet_79.jpg', '20120712_WORK_01.jpg', '20121009_WORK_01.jpg',
			'20160710_G12_2058.jpg', '20160824_70D_1169.jpg', '20160824_70D_1176.jpg', '20160824_70D_1183.jpg', '20160901_PAUL_4728.jpg',
			'20160902_70D_1189.jpg', '20160902_70D_1198.jpg', '20160903_70D_1205.jpg', '20160908_70D_1227-Bearbeitet.jpg', '20160924_G3X_0062.jpg',
			'20160924_G3X_0085.jpg', '20160925_G3X_0091.jpg', '20160925_G3X_0131.jpg', '20160930_70D_1438.jpg', '20161002_G3X_0136.jpg',
			'20161003_70D_1458_59_60_61_62_HDR.jpg', '20161014_PANO_20161014.jpg', '20161018_G3X_0178.jpg', '20161021_G12_2061.jpg', '20161023_G12_2065.jpg',
			'20161026_G3X_0190.jpg', '20161112_70D_1591_2_3_HDR.jpg', '20161202_G3X_0205.jpg', '20161205_70D_1629_8_1_HDR.jpg', '20170408_70D_1769.jpg',
			'20170408_70D_1772.jpg', '20170419_S95_2261.jpg', '20170419_S95_2263.jpg', '20170420_S95_2278.jpg', '20170420_S95_2286.jpg',
			'20170420_S95_2288.jpg', '20170420_S95_2297.jpg', '20170420_S95_2300.jpg', '20170420_S95_2301.jpg', '20170422_S95_2380.jpg',
			'20170422_S95_2383.jpg', '20170423_S95_2400.jpg', '20170424_70D_1798.jpg', '20170424_70D_1802.jpg', '20170424_70D_1804.jpg',
			'20170528_S95_2429.jpg', '20170602_G12_2073.jpg', '20170610_G12_2074.jpg', '20170610_G12_2078.jpg', '20170628_G12_2097.jpg',
			'20170806_70D_1830.jpg', '20170806_70D_1839.jpg', '20170929_70D_2071.jpg', '20180117_70D_2101.jpg', 'autobahn_0805.jpg',
			'Industrie_1991_w.jpg', '_MG_3413-HDR.jpg', '_MG_3554-Bearbeitet.jpg', '_MG_3557.jpg', '_MG_3629.jpg' 
		];
		this.maxIndex = this.files.length;
		this.actIndex = 0;
		this.interval = 0;
		const buttons = document.querySelectorAll('.button');
		buttons[_PREV].addEventListener("click", () => {
			this.actIndex--;
			if(this.actIndex < 0) this.actIndex = this.maxIndex - 1;
			this.setImage();
	 	})
		buttons[_STOP].addEventListener("click", () => {
			if(this.interval == 0) return;
			clearInterval(this.interval);
			this.interval = 0;
	})
		buttons[_LOOP].addEventListener("click", () => {
			if(this.interval > 0) return;
			this.nextImage();
			this.interval = setInterval(this.nextImage, _WAITTIME);
		})
		buttons[_NEXT].addEventListener("click", () => { this.nextImage(); })
		this.setImage();
	}

	loadImage = url => {
		return new Promise((resolve, reject) => {
			const request = new XMLHttpRequest();
			const callback = () => {
				if(request.status == 200) {
					const blob = new Blob([request.response], { type: 'img/jpg' });
					const img = document.createElement('img');
					img.src = URL.createObjectURL(blob);
					resolve(img);
				} else {
					reject(Error(`${request.status}: ${request.statusText}`));
				}
			}
			request.open('GET', url);
			request.responseType = 'blob';
			request.addEventListener('load', callback);
			request.addEventListener('error', event => reject(Error('Netzwerk-Fehler')));
			request.send();
		})
	}
	
	async putImage(url, element, alt, clName) {
		const img = await this.loadImage(url);
		img.alt = alt;
		img.className = clName;
		element.appendChild(img);
	}
	
	setImage = () => {
		const deck = document.querySelector('.pic-container');
		while(deck.firstChild) { deck.removeChild(deck.firstChild); }
		const ind = this.actIndex;
		const act = ind + 1;
		const source = `${_FOLDER}${this.files[ind]}`;
		const alt = `Pic-${ind}`;
		this.putImage(source, deck, alt, 'slider-pic');
		document.getElementById('message').innerHTML = `File: ${this.files[ind]} ${act} von ${this.maxIndex}`;
	}

	nextImage = () => {
		this.actIndex++;
		if(this.actIndex == this.maxIndex) this.actIndex = 0;
		this.setImage();
	}
}

const slider = new SLIDER;
