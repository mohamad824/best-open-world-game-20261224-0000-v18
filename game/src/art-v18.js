(function(){
  var HD=window.HD||(window.HD={});
  var THREE=window.THREE;
  var group=null;
  var sceneRef=null,cameraRef=null,rendererRef=null;
  var mode='cover';
  var t0=0;
  var chars=[];
  var sparkles=null;
  var sparkles2=null;
  var companion=null;

  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}

  var rng=mulberry32(18099);

  var matCache={};
  function mat(color,opts){var key=color+'|'+JSON.stringify(opts||{});if(matCache[key])return matCache[key];var o=opts||{};var m=new THREE.MeshStandardMaterial({color:color,roughness:o.r||0.7,metalness:o.m||0,emissive:o.e||0,emissiveIntensity:o.ei||0,transparent:!!o.t,opacity:o.o==null?1:o.o,side:o.side});matCache[key]=m;return m;}
  var geoCache={};
  function geo(key,fn){if(geoCache[key])return geoCache[key];var g=fn();geoCache[key]=g;return g;}

  function box(w,h,d,color,opts){var g=geo('b'+w+h+d,function(){return new THREE.BoxGeometry(w,h,d);});var m=new THREE.Mesh(g,mat(color,opts));return m;}
  function cyl(rt,rb,h,seg,color,opts){var g=geo('c'+rt+rb+h+seg,function(){return new THREE.CylinderGeometry(rt,rb,h,seg);});var m=new THREE.Mesh(g,mat(color,opts));return m;}
  function sph(r,seg,color,opts){var g=geo('s'+r+seg,function(){return new THREE.SphereGeometry(r,seg,seg);});var m=new THREE.Mesh(g,mat(color,opts));return m;}
  function cone(r,h,seg,color,opts){var g=geo('k'+r+h+seg,function(){return new THREE.ConeGeometry(r,h,seg);});var m=new THREE.Mesh(g,mat(color,opts));return m;}
  function torus(r,tube,seg,color,opts){var g=geo('t'+r+tube+seg,function(){return new THREE.TorusGeometry(r,tube,8,seg);});var m=new THREE.Mesh(g,mat(color,opts));return m;}
  function ring(r,tube,seg,color,opts){return torus(r,tube,seg,color,opts);}

  var SKINS=[0xffe0bd,0xffcd94,0xeac086,0xc68642,0x8d5524,0x6b4423];
  var HAIRCOLS=[0x1a1208,0x4a2f1a,0x8b3a1a,0xe6c06a,0x9aa0a6,0xf2f2f2,0x2fb7b3,0xff88cc,0xcc3333];
  var CLOTH=[0xc0392b,0x1abc9c,0xf1c40f,0x8e44ad,0x27ae60,0xe67e22,0x2980b9,0xe84393,0x7f8c8d,0x9b2335,0x16a085,0xff6b35];

  function addShadow(g,x,y,z,s){var d=new THREE.Mesh(new THREE.CircleGeometry(s,16),mat(0x000000,{t:true,o:0.35}));d.rotation.x=-Math.PI/2;d.position.set(x,y+0.02,z);g.add(d);}

  function makeFace(headG,R,opts){
    var skin=opts.skin;
    // eye whites
    var ew=sph(R*0.16,8,0xffffff,{});
    ew.scale.set(1,1,0.45);
    var ew2=ew.clone();
    ew.position.set(-R*0.36,R*0.08,R*0.88);
    ew2.position.set(R*0.36,R*0.08,R*0.88);
    headG.add(ew,ew2);
    // iris
    var irisCol=opts.iris||0x4a3a2a;
    var ir=sph(R*0.085,8,irisCol,{});
    var ir2=ir.clone();
    ir.position.set(-R*0.36,R*0.08,R*0.92);
    ir2.position.set(R*0.36,R*0.08,R*0.92);
    headG.add(ir,ir2);
    var pu=sph(R*0.042,6,0x000000,{});
    var pu2=pu.clone();
    pu.position.set(-R*0.36,R*0.08,R*0.94);
    pu2.position.set(R*0.36,R*0.08,R*0.94);
    headG.add(pu,pu2);
    var hl=sph(R*0.02,4,0xffffff,{});
    var hl2=hl.clone();
    hl.position.set(-R*0.32,R*0.12,R*0.95);
    hl2.position.set(R*0.40,R*0.12,R*0.95);
    headG.add(hl,hl2);
    // brows
    var br=box(R*0.34,R*0.055,R*0.05,0x2a1a0a,{});
    var br2=br.clone();
    br.position.set(-R*0.36,R*0.34,R*0.90);br.rotation.z=0.18;
    br2.position.set(R*0.36,R*0.34,R*0.90);br2.rotation.z=-0.18;
    headG.add(br,br2);
    // nose
    var no=cone(R*0.09,R*0.22,6,skin,{});
    no.rotation.x=Math.PI/2;
    no.position.set(0,-R*0.08,R*0.98);
    headG.add(no);
    // mouth
    var mo=torus(R*0.17,R*0.028,12,0x8a3a3a,{});
    mo.rotation.x=Math.PI/2;mo.rotation.z=Math.PI;
    mo.position.set(0,-R*0.38,R*0.90);
    headG.add(mo);
    // ears
    var ea=sph(R*0.13,6,skin,{});
    var ea2=ea.clone();
    ea.position.set(-R*0.95,0,0);ea.scale.set(0.6,1,0.7);
    ea2.position.set(R*0.95,0,0);ea2.scale.set(0.6,1,0.7);
    headG.add(ea,ea2);
    if(opts.female||opts.young){
      var bl=sph(R*0.14,6,0xff99aa,{t:true,o:0.55});
      var bl2=bl.clone();
      bl.position.set(-R*0.55,-R*0.18,R*0.82);bl.scale.set(1,0.6,0.5);
      bl2.position.set(R*0.55,-R*0.18,R*0.82);bl2.scale.set(1,0.6,0.5);
      headG.add(bl,bl2);
    }
    // chin softness
    var ch=sph(R*0.3,6,skin,{});
    ch.position.set(0,-R*0.55,R*0.7);ch.scale.set(0.9,0.7,0.8);
    headG.add(ch);
  }

  function makeHair(headG,R,opts){
    var hc=opts.hairColor;
    var st=opts.hairStyle||'cap';
    if(st==='bald'){
      if(opts.beard){
        var bd=cone(R*0.35,R*0.28,6,hc,{});
        bd.rotation.x=-Math.PI/2;bd.position.set(0,-R*0.55,R*0.85);headG.add(bd);
        var bd2=box(R*0.3,0.06,R*0.12,hc,{});bd2.position.set(0,-R*0.35,R*0.92);headG.add(bd2);
      }
      return;
    }
    var cap=sph(R*1.06,10,hc,{});
    cap.position.set(0,R*0.18,-R*0.14);cap.scale.set(1,0.85,1.05);
    headG.add(cap);
    // fringe
    if(st!=='mohawk'){
      var fr=box(R*1.2,0.08,R*0.22,hc,{});
      fr.position.set(0,R*0.5,R*0.72);fr.rotation.x=-0.3;headG.add(fr);
    }
    if(st==='cap'){}
    if(st==='long'){
      var back=box(R*1.5,R*3.2,R*0.25,hc,{});
      back.position.set(0,-R*1.1,-R*0.75);headG.add(back);
      var l1=cyl(R*0.07,R*0.05,R*1.8,6,hc,{});l1.position.set(-R*0.9,-R*0.8,R*0.3);l1.rotation.z=0.12;headG.add(l1);
      var l2=l1.clone();l2.position.set(R*0.9,-0.55*R,R*0.3);l2.rotation.z=-0.12;headG.add(l2);
    }
    if(st==='bun'){
      var bn=sph(R*0.32,8,hc,{});bn.position.set(0,R*0.9,-R*0.5);headG.add(bn);
    }
    if(st==='ponytail'){
      var pt=cyl(R*0.06,R*0.09,R*1.3,6,hc,{});pt.position.set(0,R*0.4,-R*0.85);pt.rotation.x=0.6;headG.add(pt);
    }
    if(st==='spiky'){
      for(var i=0;i<5;i++){
        var sp=cone(R*0.12,R*0.45,5,hc,{});
        var a=(i-2)*0.45;sp.position.set(Math.sin(a)*R*0.6,R*1.05+Math.abs(i-2)*0.05,Math.cos(a)*-R*0.2);sp.rotation.x=-0.4+Math.abs(i-2)*0.15;headG.add(sp);
      }
    }
    if(st==='mohawk'){
      for(var j=0;j<4;j++){
        var mk=box(R*0.12,R*0.45,R*0.18,hc,{});mk.position.set(0,R*0.95-j*0.05,-R*0.05*j);headG.add(mk);
      }
    }
    if(st==='bob'){
      var bb=cap.clone();bb.scale.set(1.05,0.9,1.1);bb.position.set(0,0,-R*0.1);headG.add(bb);
      var bs=box(R*0.18,R*0.6,R*0.12,hc,{});var bs2=bs.clone();
      bs.position.set(-R*0.95,-R*0.25,0);bs2.position.set(R*0.95,-R*0.25,0);headG.add(bs,bs2);
    }
  }

  function makeHat(headG,R,opts){
    var ht=opts.hat||'none';
    if(ht==='none')return;
    if(ht==='brim'){
      var brm=cyl(R*1.9,R*1.9,R*0.03,20,opts.hatColor||0x6b4423,{});
      brm.position.set(0,R*0.75,0);headG.add(brm);
      var dome=sph(R*1.05,10,opts.hatColor||0x6b4423,{});
      dome.position.set(0,R*0.95,0);dome.scale.set(1,0.6,1);headG.add(dome);
    }
    if(ht==='hood'){
      var hd=sph(R*1.18,10,opts.hatColor||0x4a3a6a,{});
      hd.position.set(0,R*0.15,-R*0.1);hd.scale.set(1.05,1.1,1.15);headG.add(hd);
      var rim=torus(R*1.02,R*0.04,16,opts.hatColor||0x4a3a6a,{});
      rim.position.set(0,R*0.1,R*0.9);rim.rotation.x=Math.PI/2;headG.add(rim);
    }
    if(ht==='cap'){
      var cp=sph(R*1.02,10,opts.hatColor||0xc0392b,{});
      cp.position.set(0,R*0.55,0);cp.scale.set(1,0.55,1);headG.add(cp);
      var cb=box(R*1.1,R*0.05,R*0.35,opts.hatColor||0xc0392b,{});
      cb.position.set(0,R*0.55,R*0.75);headG.add(cb);
    }
    if(ht==='scarf'){
      var sc=torus(R*1.3?R*0.9:R*0.9,R*0.035,16,opts.hatColor||0xc0392b,{});
      sc.position.set(0,-0.2*R?0:0,0);
      // simpler: around neck handled below; place torus at neck
      sc.position.set(0,-R*0.2,0);headG.add(sc);
      var tail=box(0.06*R,0.7*R,0.06*R,opts.hatColor||0xc0392b,{});
      tail.position.set(R*0.15,-0.7*R,R*0.3);headG.add(tail);
    }
    if(ht==='circlet'){
      var ci=torus(R*1.02,R*0.025,18,0xffd700,{m:0.6});
      ci.position.set(0,R*0.6,0);ci.rotation.x=0.2;headG.add(ci);
      var gem=sph(R*0.12,6,0xff3366,{e:0xff3366,ei:0.6});gem.position.set(0,R*0.6,R*0.95);headG.add(gem);
    }
  }

  // makeHuman + rest appended in subsequent chunks; keep scope open
  
  function makeHuman(opts){
    opts=opts||{};
    var H=opts.height||3.6;
    var skin=opts.skin||SKINS[Math.floor(rng()*SKINS.length)];
    var hairColor=opts.hairColor||HAIRCOLS[Math.floor(rng()*HAIRCOLS.length)];
    var topColor=opts.topColor||CLOTH[Math.floor(rng()*CLOTH.length)];
    var bottomColor=opts.bottomColor||CLOTH[Math.floor(rng()*CLOTH.length)];
    var outfit=opts.outfit||'tunic';
    var hat=opts.hat||'none';
    var female=!!opts.female;
    var hairStyle=opts.hairStyle||'cap';
    var rig={hip:null,torso:null,neck:null,head:null,shoulderL:null,shoulderR:null,elbowL:null,elbowR:null,thighL:null,thighR:null,kneeL:null,kneeR:null,capeSegs:[],hairParts:[]};
    var g=new THREE.Group();
    var R=H/14;

    // hip pivot group at y=0.52H
    var hip=new THREE.Group();hip.position.set(0,0.52*H,0);g.add(hip);rig.hip=hip;
    var hipBlock=cyl(0.085*H,0.095*H,0.12*H,10,bottomColor?bottomColor:0x333333,{});
    hipBlock.position.set(0,0,0);hip.add(hipBlock);

    // thighs
    function makeLeg(side){
      var thighPivot=new THREE.Group();thighPivot.position.set(side*0.055*H,0,0);hip.add(thighPivot);
      var thigh=cyl(0.045*H,0.034*H,0.24*H,8,bottomColor,{});
      thigh.position.set(0,-0.12*H,0);thighPivot.add(thigh);
      var knee=new THREE.Group();knee.position.set(0,-0.24*H,0);thighPivot.add(knee);
      var shin=cyl(0.032*H,0.024*H,0.24*H,8,bottomColor,{});
      shin.position.set(0,-0.12*H,0);knee.add(shin);
      var foot=box(0.06*H,0.05*H,0.11*H,0x3a2a1a,{});
      foot.position.set(0,-0.26*H,0.04*H);knee.add(foot);
      return {thighPivot:thighPivot,knee:knee};
    }
    var LL=makeLeg(-1);var LR=makeLeg(1);
    rig.thighL=LL.thighPivot;rig.thighR=LR.thighPivot;rig.kneeL=LL.knee;rig.kneeR=LR.knee;

    // torso group centre 0.685H (relative to g origin); use pivot at waist 0.55H? We'll add torso mesh to g at y 0.685
    var torso=new THREE.Group();torso.position.set(0,0.55*H,0);g.add(torso);rig.torso=torso;
    var torsoMesh=cyl(0.105*H,0.082*H,0.27*H,10,topColor,{});
    torsoMesh.position.set(0,0.135*H,0);torsoMesh.scale.z=0.72;torso.add(torsoMesh);

    // neck
    var neck=new THREE.Group();neck.position.set(0,0.82*H,0);g.add(neck);rig.neck=neck;
    var neckMesh=cyl(0.028*H,0.028*H,0.05*H,8,skin,{});neckMesh.position.set(0,0.025*H,0);neck.add(neckMesh);

    // head group at 0.855H
    var head=new THREE.Group();head.position.set(0,0.855*H,0);g.add(head);rig.head=head;
    var headMesh=sph(R,12,skin,{});headMesh.scale.set(1,1.12,0.94);headMesh.position.set(0,R/1?R:R,0);head.add(headMesh);
    // face on +z surface
    var faceAnchor=new THREE.Group();faceAnchor.position.y=R;head.add(faceAnchor);
    makeFace(faceAnchor,R,{skin:skin,female:female,iris:opts.iris||null});
    // hair
    var hairAnchor=new THREE.Group();hairAnchor.position.y=R;head.add(hairAnchor);
    makeHair(hairAnchor,R,{hairColor:hairColor,hairStyle:hairStyle,female:female,beard:opts.beard});
    // hat
    var hatAnchor=new THREE.Group();hatAnchor.position.y=R;head.add(hatAnchor);
    makeHat(hatAnchor,R,{hat:hat,hatColor:opts.hatColor||topColor});
    rig.hairParts.push(hairAnchor);

    // shoulders
    var shoulderL=new THREE.Group();shoulderL.position.set(-0.127*H,0.815*H,0);g.add(shoulderL);rig.shoulderL=shoulderL;
    var shoulderR=new THREE.Group();shoulderR.position.set(0.127*H,0.815*H,0);g.add(shoulderR);rig.shoulderR=shoulderR;
    // upper arms
    function makeArm(side,shoulder,elbowOut){
      var upper=cyl(0.034*H,0.028*H,0.175*H,8,topColor? (outfit==='guard'?topColor:topColor):topColor,{});
      upper.position.set(0,-0.0875*H,0);shoulder.add(upper);
      var elbow=new THREE.Group();elbow.position.set(0,-0.175*H,0);shoulder.add(elbow);
      var forearm=cyl(0.028*H,0.024*H,0.155*H,8,skin,{});
      forearm.position.set(0,-0.0775*H,0);elbow.add(forearm);
      var hand=sph(0.032*H,6,skin,{});hand.position.set(0,-0.17*H,0);hand.scale.set(1,0.85,1);elbow.add(hand);
      // sleeve cuff
      var cuff=cyl(0.033*H,0.033*H,0.02*H,8,topColor,{});
      cuff.position.set(0,-0.01*H,0);elbow.add(cuff);
      shoulder.rotation.z=side>0?-0.09:0.09;
      elbow.rotation.x=-0.18;
      return elbow;
    }
    var elL=makeArm(-1,shoulderL);var elR=makeArm(1,shoulderR);
    rig.elbowL=elL;rig.elbowR=elR;

    // outfit extras
    if(outfit==='tunic'){
      var skirt=cone(0.13*H,0.18*H,12,topColor,{});
      skirt.position.set(0,0.44*H,0);g.add(skirt);
      var belt=torus(0.13*H,0.018*H,16,0x6b4423,{});
      belt.position.set(0,0.55*H,0);belt.rotation.x=Math.PI/2;g.add(belt);
    } else if(outfit==='robe'){
      var rb=cone(0.185*H,0.76*H,12,topColor,{});
      rb.position.set(0,0.40*H,0);g.add(rb);
      var sash=box(0.04*H,0.4*H,0.02*H,0xd4af37,{});sash.position.set(0.08*H,0.62*H,0.12*H);sash.rotation.z=0.4;g.add(sash);
      var belt2=torus(0.13*H,0.018*H,16,0x6b4423,{});belt2.position.set(0,0.55*H,0);belt2.rotation.x=Math.PI/2;g.add(belt2);
    } else if(outfit==='dress'){
      var dr=cone(0.20*H,0.40*H,14,topColor,{});
      dr.position.set(0,0.32*H,0);g.add(dr);
    } else if(outfit==='vest'){
      var sh=box(0.17*H,0.26*H,0.11*H,0xf5f0e0,{});sh.position.set(0,0.685*H,0.02*H);g.add(sh);
      var v1=box(0.07*H,0.24*H,0.05*H,topColor,{});v1.position.set(-0.09*H,0.68*H,0.14*H);g.add(v1);
      var v2=v1.clone();v2.position.x=0.09*H;g.add(v2);
      var belt3=torus(0.13*H,0.018*H,16,0x6b4423,{});belt3.position.set(0,0.55*H,0);belt3.rotation.x=Math.PI/2;g.add(belt3);
    } else if(outfit==='guard'){
      var ar=box(0.19*H,0.26*H,0.11*H,topColor,{});ar.position.set(0,0.685*H,0);g.add(ar);
      var spL=sph(0.06*H,8,topColor,{});spL.position.set(-0.16*H,0.83*H,0);spL.scale.set(1.2,0.6,1.2);g.add(spL);
      var spR=spL.clone();spR.position.x=0.16*H;g.add(spR);
      var emblem=sph(0.05*H,8,0xd4af37,{m:0.6});emblem.position.set(0,0.72*H,0.12*H);g.add(emblem);
      var belt4=torus(0.13*H,0.018*H,16,0x6b4423,{});belt4.position.set(0,0.55*H,0);belt4.rotation.x=Math.PI/2;g.add(belt4);
      // cape segments
      if(opts.cape){
        var prev=null;
        for(var ci=0;ci<3;ci++){
          var seg=box(0.30*H,0.20*H,0.02*H,opts.capeColor||0x9b2335,{});
          seg.position.set(0,0.78*H-ci*0.18*H,-0.18*H-ci*0.05*H);
          g.add(seg);rig.capeSegs.push(seg);
        }
      }
    }
    // pants for tunic/vest/guard: already bottomColor on legs; add knee? fine.
    // small details
    if(opts.pouch){
      var pz=box(0.06*H,0.07*H,0.04*H,0x6b4423,{});pz.position.set(-0.16*H,0.52*H,0.08*H);g.add(pz);
    }
    if(opts.apron){
      var ap=box(0.22*H,0.32*H,0.03*H,0xf5f0e0,{});ap.position.set(0,0.45*H,0.16*H);g.add(ap);
    }
    if(opts.satchel){
      var sa=box(0.12*H,0.16*H,0.06*H,0x6b4423,{});sa.position.set(0.22*H,0.55*H,0);g.add(sa);
    }
    if(opts.necklace){
      var nk=torus(0.05*H,0.008*H,12,0xd4af37,{m:0.6});nk.position.set(0,0.83*H,0.02*H);nk.rotation.x=Math.PI/2;g.add(nk);
    }
    if(opts.cuffs){
      var cf=cyl(0.034*H,0.034*H,0.02*H,8,0xd4af37,{});cf.position.set(-0.127*H,0.73*H,0);g.add(cf);
      var cf2=cf.clone();cf2.position.x=0.127*H;g.add(cf2);
    }

    // staff for elder
    if(opts.staff){
      var stf=cyl(0.012*H,0.012*H,1.6*H,6,0x6b4423,{});stf.position.set(0.22*H,0.8*H,0);g.add(stf);
      var orb=sph(0.06*H,8,0x66ccff,{e:0x66ccff,ei:0.8});orb.position.set(0.22*H,1.6*H,0);g.add(orb);
    }
    // crate for carry
    if(opts.crate){
      var cr=box(0.35*H,0.28*H,0.3*H,0x8b5a2b,{});cr.position.set(0,0.35*H,0.25*H);g.add(cr);
    }
    // basket
    if(opts.basket){
      var bk=box(0.3*H,0.22*H,0.26*H,0xc9a227,{});bk.position.set(0,0.32*H,0.22*H);g.add(bk);
    }

    addShadow(g,0,0,0,H*0.25);
    return {group:g,rig:rig};
  }
  function animateChar(entry,t){
    var rig=entry.rig;var H=entry.H;var mode=entry.mode;var phase=entry.phase;var speed=entry.speed||1;
    if(mode==='walk'||mode==='run'||mode==='carry'){
      var rs=mode==='run'?1.9:1;var ampThigh=mode==='run'?0.85:0.55;var ampKnee=mode==='run'?1.25:0.85;var ampArm=mode==='run'?0.75:0.45;var lean=mode==='run'?0.22:0.06;var bob=mode==='run'?0.06*H:0.035*H;
      var ph=t*speed*2.2*rs+phase;
      rig.thighL.rotation.x=Math.sin(ph)*ampThigh;
      rig.thighR.rotation.x=Math.sin(ph+Math.PI)*ampThigh;
      rig.kneeL.rotation.x=Math.max(0,-Math.sin(ph-0.6))*ampKnee;
      rig.kneeR.rotation.x=Math.max(0,-Math.sin(ph+Math.PI-0.6))*ampKnee;
      rig.shoulderL.rotation.x=Math.sin(ph+Math.PI)*ampArm;
      rig.shoulderR.rotation.x=Math.sin(ph)*ampArm;
      rig.elbowL.rotation.x=-0.35-0.25*Math.max(0,Math.sin(ph+Math.PI));
      rig.elbowR.rotation.x=-0.35-0.25*Math.max(0,Math.sin(ph));
      rig.hip.rotation.y=Math.sin(ph)*0.10;
      rig.torso.rotation.y=-Math.sin(ph)*0.12;
      rig.torso.rotation.x=lean;
      entry.group.position.x=entry.basePos.x+Math.cos(ph)*0.03*H;
      entry.group.position.y=Math.abs(Math.cos(ph))*bob;
      rig.head.rotation.x=Math.sin(ph*2)*0.04;
      rig.head.rotation.y=Math.sin(ph)*0.05;
      // translation drift
      var fwd=Math.sin(ph*0.5)*0.3;
      entry.group.position.z=entry.basePos.z+fwd*0.5;
    } else if(mode==='wave'){
      rig.shoulderR.rotation.z=-2.55;
      rig.elbowR.rotation.z=-0.25+Math.sin(t*6+phase)*0.45;
      rig.shoulderL.rotation.z=0.15+Math.sin(t*1.2+phase)*0.15;
      rig.elbowL.rotation.x=-0.4;
      rig.torso.rotation.y=Math.sin(t*0.8+phase)*0.08;
      entry.group.position.y=Math.abs(Math.sin(t*2+phase))*0.015*H;
      rig.head.rotation.y=Math.sin(t*1.5+phase)*0.25;
      rig.head.rotation.z=-0.15;
    } else if(mode==='talk'){
      rig.shoulderL.rotation.x=-0.9;rig.shoulderR.rotation.x=-0.9;
      rig.elbowL.rotation.x=-0.5+Math.sin(t*2.7+phase)*0.35;
      rig.elbowR.rotation.x=-0.5+Math.sin(t*2.7+phase+Math.PI)*0.35;
      rig.torso.rotation.y=Math.sin(t*0.9+phase)*0.12;
      rig.head.rotation.y=Math.sin(t*0.7+phase)*0.2;
      rig.head.rotation.x=Math.sin(t*1.6+phase)*0.06;
      entry.group.position.y=Math.sin(t*1.1+phase)*0.01*H;
    } else if(mode==='idle'){
      rig.torso.rotation.x=Math.sin(t*1.4+phase)*0.02;
      rig.shoulderL.rotation.z=0.05+Math.sin(t*0.9+phase)*0.06;
      rig.shoulderR.rotation.z=-0.05+Math.sin(t*0.9+phase+1)*0.06;
      rig.head.rotation.y=Math.sin(t*0.5+phase)*0.35;
      rig.hip.rotation.y=Math.sin(t*0.6+phase)*0.05;
      entry.group.position.y=Math.sin(t*1.1+phase)*0.008*H;
    } else if(mode==='heroic'){
      if(rig.torso)rig.torso.rotation.x=Math.sin(t*1.4)*0.03;
      if(rig.shoulderR){rig.shoulderR.rotation.z=-2.25+Math.sin(t*1.1)*0.06;rig.shoulderR.rotation.x=-0.25;}
      if(rig.elbowR){rig.elbowR.rotation.z=-0.35;rig.elbowR.rotation.x=-0.2;}
      if(rig.shoulderL){rig.shoulderL.rotation.z=0.85;rig.shoulderL.rotation.x=-0.55;}
      if(rig.elbowL){rig.elbowL.rotation.x=-0.9;rig.elbowL.rotation.z=0.3;}
      if(rig.head)rig.head.rotation.y=Math.sin(t*0.5)*0.06;
      if(rig.thighL)rig.thighL.rotation.z=0.06;
      if(rig.thighR)rig.thighR.rotation.z=-0.06;
      if(rig.capeSegs&&rig.capeSegs.length){
        for(var ci=0;ci<rig.capeSegs.length;ci++){
          rig.capeSegs[ci].rotation.x=Math.sin(t*1.4+ci*0.5)*0.05;
        }
      }
    } else if(mode==='carry'){
      rig.shoulderL.rotation.x=-1.1;rig.shoulderR.rotation.x=-1.1;
      rig.elbowL.rotation.x=-0.6;rig.elbowR.rotation.x=-0.6;
      // walk legs
      var ph2=t*speed*2.2+phase;
      rig.thighL.rotation.x=Math.sin(ph2)*0.5;
      rig.thighR.rotation.x=Math.sin(ph2+Math.PI)*0.5;
      rig.kneeL.rotation.x=Math.max(0,-Math.sin(ph2-0.6))*0.7;
      rig.kneeR.rotation.x=Math.max(0,-Math.sin(ph2+Math.PI-0.6))*0.7;
      entry.group.position.y=Math.abs(Math.cos(ph2))*0.03*H;
    }
    // cape wave
    if(rig.capeSegs.length){
      for(var ci=0;ci<rig.capeSegs.length;ci++){
        rig.capeSegs[ci].rotation.x=Math.sin(t*2+phase+ci*0.5)*0.15+0.1;
        rig.capeSegs[ci].position.z=-0.18*H-ci*0.05*H+Math.sin(t*2+phase+ci)*0.02*H;
      }
    }
    // hair sway
    // (hair anchor is in head group, already follows head)
  }

  // companion sprite
  function makeCompanion(){
    var g=new THREE.Group();
    var body=sph(0.45,10,0xffffff,{});
    body.scale.set(1,1.1,0.9);g.add(body);
    var eyeL=sph(0.12,6,0x1a1a2a,{});eyeL.position.set(-0.14,0.12,0.38);g.add(eyeL);
    var eyeR=eyeL.clone();eyeR.position.x=0.14;g.add(eyeR);
    var hl=sph(0.05,4,0xffffff,{});hl.position.set(-0.12,0.16,0.42);g.add(hl);
    var hl2=hl.clone();hl2.position.x=0.16;g.add(hl2);
    var cheek=sph(0.1,6,0xff99aa,{t:true,o:0.6});cheek.position.set(-0.25,-0.05,0.3);cheek.scale.set(1,0.5,0.6);g.add(cheek);
    var cheek2=cheek.clone();cheek2.position.x=0.25;g.add(cheek2);
    var earL=cone(0.12,0.3,6,0xffffff,{});earL.position.set(-0.3,0.35,0);earL.rotation.z=0.6;g.add(earL);
    var earR=earL.clone();earR.position.x=0.3;earR.rotation.z=-0.6;g.add(earR);
    var halo=torus(0.55,0.02,16,0xffd700,{e:0xffd700,ei:0.9});halo.position.set(0,0.7,0);halo.rotation.x=Math.PI/2;g.add(halo);
    var wingL=cone(0.25,0.6,4,0xffd700,{t:true,o:0.7});wingL.position.set(-0.5,-0.05,0);wingL.rotation.z=1.2;g.add(wingL);
    var wingR=wingL.clone();wingR.position.x=0.5;wingR.rotation.z=-1.2;g.add(wingR);
    return g;
  }

  function makeSword(){
    var g=new THREE.Group();
    var blade=box(0.5,3.1,0.12,0x66ddff,{e:0x22aaff,ei:0.7});
    blade.position.set(0,1.6,0);g.add(blade);
    var core=box(0.13,3.0,0.04,0xffffff,{e:0xffffff,ei:1.0});core.position.set(0,1.6,0.02);g.add(core);
    var tip=cone(0.18,0.45,4,0x66ddff,{e:0x22aaff,ei:0.7});tip.position.set(0,3.25,0);g.add(tip);
    var guard=box(0.95,0.08,0.12,0xd4af37,{m:0.7});guard.position.set(0,0.05,0);g.add(guard);
    var grip=cyl(0.05,0.05,0.35,8,0x2a1a0a,{});grip.position.set(0,-0.18,0);g.add(grip);
    var pommel=sph(0.09,8,0xd4af37,{m:0.7});pommel.position.set(0,-0.4,0);g.add(pommel);
    return g;
  }
  function makeShield(){
    var g=new THREE.Group();
    var disc=cyl(1.05,1.05,0.12,24,0x1abc9c,{});
    disc.rotation.x=Math.PI/2;g.add(disc);
    var ring1=torus(0.95,0.06,24,0xffffff,{m:0.3});ring1.position.set(0,0,0.07);g.add(ring1);
    var ring2=torus(0.6,0.05,20,0xd4af37,{m:0.6});ring2.position.set(0,0,0.08);g.add(ring2);
    var boss=sph(0.22,10,0xd4af37,{m:0.7});boss.position.set(0,0,0.15);g.add(boss);
    var em=box(0.3,0.3,0.05,0xffffff,{e:0xffffff,ei:0.4});em.position.set(0,0,0.1);g.add(em);
    return g;
  }

  // group
  group=new THREE.Group();
  // will be added to scene in init

  var heroEntry=null;
  function buildCover(){
    // clear
    while(group.children.length)group.remove(group.children[0]);
    chars=[];
    // hero
    var hero=makeHuman({height:6.3,female:true,skin:SKINS[0],hairColor:0xc0e8ff,hairStyle:'long',topColor:0x1abc9c,bottomColor:0xffffff,outfit:'guard',hat:'circlet',cape:true,capeColor:0x9b2335,cuffs:true,necklace:true});
    hero.group.position.set(31,0,21.5);
    hero.group.rotation.y=-0.60;
    // sword in right hand
    var sword=makeSword();
    hero.rig.elbowR.add(sword);
    sword.position.set(0.18*6.3,-0.05*6.3,0.12*6.3);
    sword.rotation.set(-0.4,0.6,0.5);
    sword.scale.set(1.2,1.2,1.2);
    // shield in left hand
    var shield=makeShield();
    hero.rig.elbowL.add(shield);
    shield.position.set(0,-0.05*6.3,-0.05*6.3);
    shield.rotation.set(0,0.2,0);
    shield.scale.set(0.85,0.85,0.85);
    group.add(hero.group);
    heroEntry={group:hero.group,rig:hero.rig,H:6.3,mode:'idle',phase:0,speed:1,basePos:{x:31,y:0,z:21.5},baseYaw:-0.60};
    heroEntry.mode='heroic';
    chars.push(heroEntry);
    // companion
    var comp=makeCompanion();comp.position.set(34.4,4.7,23.2);comp.scale.set(0.85,0.85,0.85);group.add(comp);
    companion=comp;
    // contact shadows already in makeHuman
    // crowd
    var crowd=[
      {pos:[16.5,0,24],H:3.4,mode:'wave',opts:{female:true,outfit:'dress',hairStyle:'long',topColor:CLOTH[7],bottomColor:CLOTH[0],hat:'none'}},
      {pos:[19,0,26.5],H:3.3,mode:'walk',opts:{female:false,outfit:'tunic',hairStyle:'cap',topColor:CLOTH[5],bottomColor:CLOTH[9],hat:'brim'}},
      {pos:[23,0,27],H:3.4,mode:'talk',opts:{female:true,outfit:'robe',hairStyle:'bun',topColor:CLOTH[3],bottomColor:CLOTH[2],hat:'scarf'}},
      {pos:[10,0,20],H:3.6,mode:'walk',opts:{female:false,outfit:'tunic',hairStyle:'cap',topColor:0x8e44ad,bottomColor:0x333333,hat:'none'}},      {pos:[38.5,0,20],H:3.4,mode:'carry',opts:{female:false,outfit:'vest',hairStyle:'ponytail',topColor:CLOTH[10],bottomColor:CLOTH[1],apron:true,crate:true,hat:'none'}},
      {pos:[13.5,0,23],H:1.9,mode:'run',opts:{female:true,outfit:'tunic',hairStyle:'spiky',topColor:CLOTH[11],bottomColor:CLOTH[4],hat:'none'}},
      {pos:[41,0,14],H:3.6,mode:'idle',opts:{female:false,outfit:'robe',hairStyle:'bald',beard:true,topColor:CLOTH[8],bottomColor:CLOTH[8],hat:'none',staff:true}},
      {pos:[25.5,0,15.5],H:3.3,mode:'walk',opts:{female:true,outfit:'dress',hairStyle:'bob',topColor:CLOTH[6],bottomColor:CLOTH[6],hat:'none'}},
      {pos:[34,0,26.5],H:3.4,mode:'talk',opts:{female:false,outfit:'vest',hairStyle:'ponytail',topColor:CLOTH[1],bottomColor:CLOTH[10],hat:'none'}}
    ];
    var yawList=[-0.4,0.3,-0.6,0.5,-0.2,0.7,-0.1,0.4,-0.5];
    for(var i=0;i<crowd.length;i++){
      var c=crowd[i];
      var o=Object.assign({},c.opts,{height:c.H,skin:SKINS[i%SKINS.length],hairColor:HAIRCOLS[i%HAIRCOLS.length]});
      var h=makeHuman(o);
      h.group.position.set(c.pos[0],0,c.pos[2]);
      h.group.rotation.y=yawList[i]||0;
      group.add(h.group);
      chars.push({group:h.group,rig:h.rig,H:c.H,mode:c.mode,phase:i*0.7,speed:0.9+i*0.05,basePos:{x:c.pos[0],y:0,z:c.pos[2]},baseYaw:yawList[i]||0});
    }
    // flower patches
    for(var f=0;f<12;f++){
      var fl=sph(0.15,6,[0xff66aa,0xffcc44,0x66ccff,0xff8833][f%4],{});
      fl.position.set(15+f*2.2,0.05,19+(f%3)*1.5);
      fl.scale.set(1,0.4,1);group.add(fl);
    }
    // lantern glow spheres
    for(var l=0;l<4;l++){
      var ln=sph(0.16,8,0xffcc66,{e:0xffcc66,ei:1.2});ln.position.set(18+l*7,3.1,26);group.add(ln);
    }
    // sparkles
    sparkles=makeSparkles(0xffd700,80);
    sparkles.position.set(30,2,23);group.add(sparkles);
  }

  function makeSparkles(color,n){
    var pts=[];
    for(var i=0;i<n;i++){pts.push(new THREE.Vector3((rng()-0.5)*8,rng()*6,(rng()-0.5)*8));}
    var g=new THREE.BufferGeometry();g.setFromPoints(pts);
    var m=new THREE.PointsMaterial({color:color,size:0.12,transparent:true,opacity:0.8});
    return new THREE.Points(g,m);
  }

  function buildTown(){
    while(group.children.length)group.remove(group.children[0]);
    chars=[];
    // foreground row 1
    var xs=[];for(var i=-33;i<=33;i+=6)xs.push(i);
    var z1=42,z2=44;
    var idx=0;
    function row(z,yawSign,Hmin,Hmax,count){
      for(var i=0;i<count;i++){
        var x=-33+i*(66/(count-1));
        var H=Hmin+(rng()*(Hmax-Hmin));
        var o={
          height:H,
          skin:SKINS[Math.floor(rng()*SKINS.length)],
          hairColor:HAIRCOLS[Math.floor(rng()*HAIRCOLS.length)],
          topColor:CLOTH[Math.floor(rng()*CLOTH.length)],
          bottomColor:CLOTH[Math.floor(rng()*CLOTH.length)],
          outfit:['tunic','robe','dress','vest','guard'][Math.floor(rng()*5)],
          hairStyle:['cap','long','bun','ponytail','spiky','bob'][Math.floor(rng()*6)],
          hat:['none','brim','hood','cap','scarf','circlet'][Math.floor(rng()*6)],
          female:rng()>0.5
        };
        if(o.outfit==='guard'){o.cape=rng()>0.5;o.capeColor=CLOTH[Math.floor(rng()*CLOTH.length)];}
        if(o.hat==='circlet')o.necklace=true;
        if(rng()>0.7)o.pouch=true;
        if(rng()>0.8)o.satchel=true;
        var h=makeHuman(o);
        var zpos=z+(rng()*2-1);
        h.group.position.set(x,0,zpos);
        var yaw=(rng()*1.2-0.6);
        h.group.rotation.y=yaw;
        group.add(h.group);
        var modes=['walk','wave','talk','carry','run','idle'];
        var mode=modes[Math.floor(rng()*modes.length)];
        if(mode==='carry'){o.apron=true;o.crate=true;}
        chars.push({group:h.group,rig:h.rig,H:H,mode:mode,phase:idx*0.9,speed:0.85+idx*0.04,basePos:{x:x,y:0,z:zpos},baseYaw:yaw});
        idx++;
      }
    }
    row(40,1,5.4,6.2,12);
    row(44,1,4.6,4.9,8);
    // market stalls
    for(var s=0;s<4;s++){
      var sx=s<2?-28:28;var sz=40;
      var aw=box(4,0.15,2.5,[0xcc3333,0x2980b9,0x27ae60,0xf1c40f][s],{});
      aw.position.set(sx+ (s%2)*2,2.6,sz);group.add(aw);
      var p1=box(0.12,2.6,0.12,0x6b4423,{});p1.position.set(sx-1.8,1.3,sz-1);group.add(p1);
      var p2=p1.clone();p2.position.x=sx+1.8;p2.position.z=sz+1;group.add(p2);
      var p3=p1.clone();p3.position.z=sz+1;group.add(p3);
      var p4=p1.clone();p4.position.x=sx+1.8;p4.position.z=sz-1;group.add(p4);
      var crate=box(0.8,0.6,0.8,0x8b5a2b,{});crate.position.set(sx,0.3,sz+0.5);group.add(crate);
      var barrel=cyl(0.35,0.35,0.7,10,0x6b4423,{});barrel.position.set(sx+1.2,0.35,sz-0.5);group.add(barrel);
    }
    // flower beds
    for(var fb=0;fb<6;fb++){
      var bed=box(2.5,0.1,1.2,0x3a7a3a,{});bed.position.set(-15+fb*6,0.05,46);group.add(bed);
      for(var ff=0;ff<5;ff++){
        var fll=sph(0.12,6,[0xff66aa,0xffcc44,0x66ccff][ff%3],{});fll.position.set(-14+fb*6+ff*0.4,0.15,46);fll.scale.set(1,0.5,1);group.add(fll);
      }
    }
    // lanterns
    for(var ll=0;ll<8;ll++){
      var lnt=sph(0.2,8,0xffcc66,{e:0xffcc66,ei:1.0});lnt.position.set(-30+ll*8,2.4,38);group.add(lnt);
    }
    // bunting
    for(var bb=0;bb<10;bb++){
      var flag=box(0.4,0.3,0.02,CLOTH[bb%CLOTH.length],{});flag.position.set(-20+bb*4,5.5,44);flag.rotation.z=Math.sin(bb)*0.3;group.add(flag);
    }
    sparkles=makeSparkles(0xffd700,60);
    sparkles.position.set(0,5,0);group.add(sparkles);
  }
  // wrapping original HD.artV15
  var origInit=null,origSetup=null,origUpdate=null;
  function ensureOrig(){
    if(!origInit && window.HD && window.HD.artV15){
      origInit=window.HD.artV15.init;
      origSetup=window.HD.artV15.setupShot;
      origUpdate=window.HD.artV15.update;
    }
  }

  function init(scene,camera,renderer){
    ensureOrig();
    if(origInit)origInit(scene,camera,renderer);
    sceneRef=scene;cameraRef=camera;rendererRef=renderer;
    if(!group.parent)scene.add(group);
  }

  function hideV16V17(mode){
    if(mode==='cover'||mode==='town'){
      if(window.HD&&window.HD.artV17&&window.HD.artV17.state)window.HD.artV17.state.group.visible=false;
      if(window.HD&&window.HD.artV16&&window.HD.artV16.state)window.HD.artV16.state.group.visible=false;
    }
  }

  function setupShot(m){
    ensureOrig();
    mode=m;
    var cam=null;
    if(origSetup)cam=origSetup(m);
    // hide groups for cover/town
    if(m==='cover'||m==='town'){
      if(window.HD&&window.HD.artV17&&window.HD.artV17.state)window.HD.artV17.state.group.visible=false;
      if(window.HD&&window.HD.artV16&&window.HD.artV16.state)window.HD.artV16.state.group.visible=false;
    }
    // clear group
    while(group.children.length)group.remove(group.children[0]);
    chars=[];
    if(m==='cover')buildCover();
    if(m==='town')buildTown();
    if(m==='boss'||m==='map'||m==='inventory'){
      // sparkles only
      sparkles=makeSparkles(0xffd700,40);
      sparkles.position.set(0,3,0);group.add(sparkles);
      if(m==='boss'){
        sparkles2=makeSparkles(0xff6633,30);sparkles2.position.set(0,4,0);group.add(sparkles2);
      }
    }
    group.visible=true;
    if(m==='cover'||m==='town'){
var pos=new THREE.Vector3(m==='cover'?22:0,m==='cover'?4.5:18,m==='cover'?34:58);
var look=new THREE.Vector3(m==='cover'?48:0,m==='cover'?4:3,m==='cover'?-8:-20);
      if(cameraRef){cameraRef.position.copy(pos);cameraRef.lookAt(look);cameraRef.fov=50;cameraRef.updateProjectionMatrix();}
      return {pos:pos,look:look};
    }
    return cam;
  }

  function update(dt,envTime){
    ensureOrig();
    if(origUpdate)origUpdate(dt,envTime);
    if(group)group.visible=true;
    var curMode=mode;
    if(curMode==='cover'||curMode==='town'){
      if(window.HD&&window.HD.artV17&&window.HD.artV17.state)window.HD.artV17.state.group.visible=false;
      if(window.HD&&window.HD.artV16&&window.HD.artV16.state)window.HD.artV16.state.group.visible=false;
    } else {
      if(window.HD&&window.HD.artV17&&window.HD.artV17.state)window.HD.artV17.state.group.visible=true;
      if(window.HD&&window.HD.artV16&&window.HD.artV16.state)window.HD.artV16.state.group.visible=true;
    }
    var t=(envTime||0);
    for(var i=0;i<chars.length;i++){
      animateChar(chars[i],t);
    }
    // companion float
    if(companion){companion.position.y=4.7+Math.sin(t*1.6)*0.18;companion.rotation.y=Math.sin(t*1.3)*0.15;}
    // sparkles rotate
    if(sparkles){sparkles.rotation.y=t*0.3;}
    if(sparkles2){sparkles2.rotation.y=t*0.5;}
  }

  window.HD.artV18={init:init,setupShot:setupShot,update:update,state:{group:group}};
  ensureOrig();
  if(window.HD.artV15 && !window.HD.artV15.__v18){
    window.HD.artV15.init=function(s,c,r){init(s,c,r);};
    window.HD.artV15.setupShot=function(m){return setupShot(m);};
    window.HD.artV15.update=function(dt,t){update(dt,t);};
    window.HD.artV15.__v18=true;
  }
  // fix state.group reference after init? group already created
})();
