// --- JAVASCRIPT LOGIC ---
document.addEventListener('DOMContentLoaded', () => {
    
    // --- APP CONTROLLER ---
    const app = {
        game: null,
        scores: { p1: 0, p2: 0 },
        // UI Elements
        menu: document.getElementById('view-menu'),
        gameView: document.getElementById('view-game'),
        board: document.getElementById('game-board'),
        status: document.getElementById('status'),
        p1: document.getElementById('badge-p1'),
        p2: document.getElementById('badge-p2'),
        s1: document.getElementById('s-p1'),
        s2: document.getElementById('s-p2'),

        load: function(t) {
            this.menu.classList.remove('active');
            this.gameView.classList.add('active');
            
            if(t==='ttt') this.game = new TTT(this);
            else if(t==='rps') this.game = new RPS(this);
            else if(t==='c4') this.game = new C4(this);
            else if(t==='db') this.game = new DB(this);
            else if(t==='go') this.game = new GO(this);
            
            if(this.game) this.game.init();
        },

        home: function() {
            this.gameView.classList.remove('active');
            this.menu.classList.add('active');
            this.game = null;
            this.board.innerHTML = ''; 
        },

        setTurn: function(p) {
            this.p1.classList.toggle('active', p===1);
            this.p2.classList.toggle('active', p===2);
            this.status.innerText = `Player ${p}'s Turn`;
            this.status.style.color = p===1 ? 'var(--p1)' : 'var(--p2)';
        },
        win: function(p) {
            this.status.innerText = `Player ${p} Wins! 🎉`;
            this.scores['p'+p]++;
            this['s'+p].innerText = this.scores['p'+p];
        },
        draw: function() {
            this.status.innerText = "It's a Draw! 🤝";
            this.status.style.color = "#aaa";
        }
    };

    // --- ATTACH EVENT LISTENERS (Guaranteed Connection) ---
    const ttt = document.getElementById('card-ttt');
    const rps = document.getElementById('card-rps');
    const c4 = document.getElementById('card-c4');
    const db = document.getElementById('card-db');
    const go = document.getElementById('card-go');

    if(ttt) ttt.addEventListener('click', () => app.load('ttt'));
    if(rps) rps.addEventListener('click', () => app.load('rps'));
    if(c4) c4.addEventListener('click', () => app.load('c4'));
    if(db) db.addEventListener('click', () => app.load('db'));
    if(go) go.addEventListener('click', () => app.load('go'));
    
    document.getElementById('btn-home').addEventListener('click', () => app.home());
    document.getElementById('btn-restart').addEventListener('click', () => { if(app.game) app.game.init(); });


    // --- GAME CLASSES ---

    class TTT {
        constructor(app) { this.app = app; }
        init() { this.b=Array(9).fill(0); this.turn=1; this.active=true; this.app.setTurn(1); this.render(); }
        render() {
            let h = '<div class="ttt-grid">';
            this.b.forEach((v,i) => {
                let c = v===1?'var(--p1)':v===2?'var(--p2)':'';
                let s = v===1?'X':v===2?'O':'';
                h += `<div class="ttt-cell" data-i="${i}" style="color:${c}">${s}</div>`;
            });
            this.app.board.innerHTML = h + '</div>';
            this.app.board.querySelector('.ttt-grid').onclick = (e) => {
                if(e.target.classList.contains('ttt-cell')) this.move(e.target.dataset.i);
            };
        }
        move(i) {
            if(!this.active || this.b[i]) return;
            this.b[i] = this.turn; this.render();
            if(this.check()) { this.active=false; this.app.win(this.turn); }
            else if(!this.b.includes(0)) { this.active=false; this.app.draw(); }
            else { this.turn=3-this.turn; this.app.setTurn(this.turn); }
        }
        check() { return [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(p=>this.b[p[0]] && this.b[p[0]]===this.b[p[1]] && this.b[p[0]]===this.b[p[2]]); }
    }

    class RPS {
        constructor(app) { this.app = app; }
        init() { this.t=1; this.p1=null; this.p2=null; this.app.setTurn(1); this.render(); }
        render() {
            let s1 = this.p1 ? (this.t===2 ? '✅' : this.emo(this.p1)) : '🤔';
            let s2 = this.p2 ? this.emo(this.p2) : '🤔';
            if(this.t===2 && !this.p2) s1 = '✅';
            let h = `<div class="rps-arena"><div class="rps-show"><div style="color:var(--p1)">${s1}</div><div style="font-size:2rem;padding-top:10px;color:#ddd">VS</div><div style="color:var(--p2)">${s2}</div></div>`;
            if(!this.p1 || !this.p2) h += `<div><button class="rps-btn" data-m="r">✊</button><button class="rps-btn" data-m="p">✋</button><button class="rps-btn" data-m="s">✌️</button></div>`;
            this.app.board.innerHTML = h + '</div>';
            this.app.board.querySelectorAll('.rps-btn').forEach(b => {
                b.onclick = () => this.pick(b.dataset.m);
            });
        }
        emo(m){return m==='r'?'✊':m==='p'?'✋':'✌️';}
        pick(m) {
            if(this.t===1){this.p1=m;this.t=2;this.app.setTurn(2);this.render();}
            else{this.p2=m;this.render();this.res();}
        }
        res() {
            if(this.p1===this.p2)this.app.draw();
            else if((this.p1==='r'&&this.p2==='s')||(this.p1==='p'&&this.p2==='r')||(this.p1==='s'&&this.p2==='p'))this.app.win(1);
            else this.app.win(2);
        }
    }

    class C4 {
        constructor(app) { this.app = app; }
        init() { this.b=Array(6).fill().map(()=>Array(7).fill(0)); this.turn=1; this.active=true; this.app.setTurn(1); this.render(); }
        render() {
            let h='<div class="c4-grid">';
            for(let c=0;c<7;c++){
                h+=`<div class="c4-col" data-c="${c}">`;
                for(let r=0;r<6;r++){
                    let cl=this.b[r][c]===1?'p1':this.b[r][c]===2?'p2':'';
                    h+=`<div class="c4-cell ${cl}"></div>`;
                }
                h+='</div>';
            }
            this.app.board.innerHTML=h+'</div>';
            this.app.board.querySelectorAll('.c4-col').forEach(c => {
                c.onclick = () => this.move(parseInt(c.dataset.c));
            });
        }
        move(c){
            if(!this.active)return;
            for(let r=5;r>=0;r--){
                if(this.b[r][c]===0){
                    this.b[r][c]=this.turn; this.render();
                    if(this.check(r,c)){this.active=false;this.app.win(this.turn);}
                    else{this.turn=3-this.turn;this.app.setTurn(this.turn);}
                    return;
                }
            }
        }
        check(r,c){
            const d=[[0,1],[1,0],[1,1],[1,-1]];
            return d.some(([dr,dc])=>{
                let k=1;
                [[1,1],[-1,-1]].forEach(([s,x])=>{
                    for(let i=1;i<4;i++){
                        let nr=r+dr*i*s,nc=c+dc*i*s;
                        if(nr<0||nr>5||nc<0||nc>6||this.b[nr][nc]!==this.turn)break;
                        k++;
                    }
                });
                return k>=4;
            });
        }
    }

    class DB {
        constructor(app){this.app=app;}
        init(){this.h=Array(5).fill().map(()=>Array(4).fill(0));this.v=Array(4).fill().map(()=>Array(5).fill(0));this.b=Array(4).fill().map(()=>Array(4).fill(0));this.turn=1;this.active=true;this.app.setTurn(1);this.render();}
        render(){
            let h='<div class="db-grid">';
            for(let r=0;r<5;r++){
                for(let c=0;c<4;c++){
                    h+='<div class="db-dot"></div>';
                    let cl=this.h[r][c]===1?'taken p1':this.h[r][c]===2?'taken p2':'';
                    h+=`<div class="db-line h ${cl}" data-t="h" data-r="${r}" data-c="${c}"></div>`;
                }
                h+='<div class="db-dot"></div>';
                if(r<4){
                    for(let c=0;c<5;c++){
                        let cl=this.v[r][c]===1?'taken p1':this.v[r][c]===2?'taken p2':'';
                        h+=`<div class="db-line v ${cl}" data-t="v" data-r="${r}" data-c="${c}"></div>`;
                        if(c<4){
                            let bc=this.b[r][c]===1?'p1':this.b[r][c]===2?'p2':'';
                            h+=`<div class="db-box ${bc}"></div>`;
                        }
                    }
                }
            }
            this.app.board.innerHTML=h+'</div>';
            this.app.board.querySelectorAll('.db-line').forEach(l => {
                l.onclick = () => this.cl(l.dataset.t, parseInt(l.dataset.r), parseInt(l.dataset.c));
            });
        }
        cl(t,r,c){
            if(!this.active)return;
            let arr=t==='h'?this.h:this.v;
            if(arr[r][c])return;
            arr[r][c]=this.turn;
            let pt=0;
            for(let i=0;i<4;i++)for(let j=0;j<4;j++)
                if(!this.b[i][j]&&this.h[i][j]&&this.h[i+1][j]&&this.v[i][j]&&this.v[i][j+1]){
                    this.b[i][j]=this.turn;pt++;
                }
            if(pt>0){
                this.app.scores['p'+this.turn]+=pt;
                this.app.s1.innerText=this.app.scores.p1;
                this.app.s2.innerText=this.app.scores.p2;
                if(this.app.scores.p1+this.app.scores.p2===16){
                    this.active=false;this.app.win(this.app.scores.p1>this.app.scores.p2?1:2);
                }
            } else { this.turn=3-this.turn;this.app.setTurn(this.turn); }
            this.render();
        }
    }

    class GO {
        constructor(app){this.app=app;}
        init(){this.b=Array(10).fill().map(()=>Array(10).fill(0));this.turn=1;this.active=true;this.app.setTurn(1);this.render();}
        render(){
            let h='<div class="go-grid">';
            for(let r=0;r<10;r++)for(let c=0;c<10;c++){
                let cl=this.b[r][c]===1?'p1':this.b[r][c]===2?'p2':'';
                h+=`<div class="go-cell ${cl}" data-r="${r}" data-c="${c}"><div class="go-stone"></div></div>`;
            }
            this.app.board.innerHTML=h+'</div>';
            this.app.board.querySelectorAll('.go-cell').forEach(c => {
                c.onclick = () => this.move(parseInt(c.dataset.r), parseInt(c.dataset.c));
            });
        }
        move(r,c){
            if(!this.active||this.b[r][c])return;
            this.b[r][c]=this.turn; this.render();
            if(this.check(r,c)){this.active=false;this.app.win(this.turn);}
            else{this.turn=3-this.turn;this.app.setTurn(this.turn);}
        }
        check(r,c){
            const d=[[0,1],[1,0],[1,1],[1,-1]];
            return d.some(([dr,dc])=>{
                let k=1;
                [[1,1],[-1,-1]].forEach(([s,x])=>{
                    for(let i=1;i<5;i++){
                        let nr=r+dr*i*s,nc=c+dc*i*s;
                        if(nr<0||nr>9||nc<0||nc>9||this.b[nr][nc]!==this.turn)break;
                        k++;
                    }
                });
                return k>=5;
            });
        }
    }

});