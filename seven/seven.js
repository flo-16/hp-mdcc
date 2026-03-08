const _PLAYER					= 0;
const _DEALER					= 1;
const _SKAT						= 7;
const _POKER					= 2;
const _FOLDER					= './cards/';
const _WAITTIME				= 1000;

class SVP {
	constructor() {
		this.startValue		= _SKAT;
		this.actPlayer		= _PLAYER;
		this.winner				= undefined;
		this.isTalon32		= true;
		this.deck					= [];
    this.players			= [	{count: 0, points: 0, total: 0, stop: false }, 
													{count: 0, points: 0, total: 0, stop: false }]; 
		this.newTalon();
		document.getElementById('con-card').addEventListener("click", () => {
			this.actPlayer = _PLAYER;
			document.getElementById('con-bank').style.visibility="visible" 
			if(this.players[_PLAYER].stop) this.clearTalon(); 
			this.winner = undefined;
			this.play();
		})
		document.getElementById('con-bank').addEventListener("click", () => {
			if(this.actPlayer == _DEALER) return;
			this.actPlayer = _DEALER;
			document.getElementById('con-card').style.visibility="hidden"
			document.getElementById('con-bank').style.visibility="hidden"
			document.getElementById('led').classList.replace("led-green", "led-red");
			this.play();
		})
		document.getElementById('head').addEventListener("click", () => {
			this.switchTalon();
		})
	}

	loadImage = url => {
		return new Promise((resolve, reject) => {
			const request = new XMLHttpRequest();
			const callback = () => {
				if(request.status == 200) {
					const blob = new Blob([request.response], { type: 'img/gif' });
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
		await element.appendChild(img);
	}
	
	newTalon = () => {
		this.deck = [];
		for(let h = 100, i = 0; h < 500; h += 100) {
			for(let e = this.startValue; e < 15; e++) {
				let fileName = h + e;
				let cardValue = e;
				if(e == 14) cardValue = 11; else 
				if(e == 13) cardValue =  4; else
				if(e == 12) cardValue =  3; else
				if(e == 11) cardValue =  2; 		
				const o = { key: i, val: cardValue, fn: fileName, act: true };
				this.deck.push(o);
				i++;
			}
		}
	}
	getCard = () => {
		const ap = this.actPlayer;
		const pool = this.deck.filter((item) => item.act);
		if(pool.length === 0) {
			this.deck.forEach((i) => { 
				i.act = true;
				pool.push(i) 
			})
		}
		const rnd_index = Math.floor(Math.random() * pool.length);
		const selected = pool[rnd_index].key;
		this.deck[selected].act = false;
		this.setCardImage(selected);
		this.players[ap].points += this.deck[selected].val;
		this.players[ap].count++;
		const tmpValues = document.querySelectorAll(".tmpVal");
		tmpValues[ap].innerHTML = this.players[ap].points;
	}
	setCardImage = (sel) => {
		const decks = document.querySelectorAll('.flex-container');
		const actIndex = (this.actPlayer + 1) % 2;
		const source = `${_FOLDER}${this.deck[sel].fn}.gif`;
		const target = decks[actIndex];
		this.putImage(source, target, 'card', 'flex-img');
	}
	clearTalon = () => {
		const tmpValues = document.querySelectorAll(".tmpVal");
		document.getElementById('con-bank').style.visibility="hidden";
		const decks = document.querySelectorAll('.flex-container');
		for(const e of this.players) {
			e.count = 0;
			e.points = 0;
			e.stop = false;
		}
		for(let i = 0; i < 2; i++) {
			tmpValues[i].innerHTML = '0';
			while(decks[i].firstChild) { decks[i].removeChild(decks[i].firstChild); }
		}
		this.winner = undefined;
	}
	switchTalon = () => {
		this.clearTalon();
		this.isTalon32 = !this.isTalon32; 
		let blatt = "";
		if(this.isTalon32) { this.startValue = _SKAT; blatt += 'Skat'; }
		else { this.startValue = _POKER; blatt += 'Poker'; }
		document.getElementById('head').innerHTML = `Wir spielen jetzt mit dem ${blatt}-Blatt`;
		this.clearTalon();
		this.newTalon();
	}
	show = () => {
		for(const e of this.players) e.stop = true;
		document.getElementById('led').classList.replace("led-red", "led-green");
		document.getElementById('con-card').style.visibility="visible"
		if((this.players[_DEALER].points) >= (this.players[_PLAYER].points)) this.players[_DEALER].total++;
		else this.players[_PLAYER].total++;
		this.winner = undefined;
	}
	play = () => {
		this.getCard();
		const ap = this.actPlayer;
		this.winner = undefined;
		if(((this.players[ap].count === 2) && (this.players[ap].points === 22)) || (this.players[ap].points == 21)) this.winner = ap;
		if((this.winner === undefined) && (this.players[ap].points > 21)) this.winner = (ap + 1) % 2;
		if(this.winner !== undefined) {
			this.players[this.winner].total++;
			for(const e of this.players) e.stop = true;
			document.getElementById('con-card').style.visibility="visible";
			if(this.actPlayer === _PLAYER) document.getElementById('con-bank').style.visibility="hidden";
			if(this.actPlayer === _DEALER) document.getElementById('led').classList.replace("led-red", "led-green"); 
			this.actPlayer = _PLAYER;
		}

		if((this.winner === undefined) && (this.actPlayer == _DEALER)) {
			const risiko = this.deck.filter((item) => item.act)
			.map((e) => { return (e.val + this.players[1].points > 21) ? -1 : 1; })
			.reduce((accumulator, currentValue) => accumulator + currentValue, 0);
			if(risiko < 0) this.show(); else window.setTimeout(() => { this.play(); }, _WAITTIME);
		}
		document.getElementById('total').innerHTML = `${this.players[_PLAYER].total}&nbsp;:&nbsp;${this.players[_DEALER].total}`;
	}
}

const svp = new SVP;