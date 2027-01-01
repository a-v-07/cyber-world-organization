(function(){
  'use strict';
  const panel=document.getElementById('cwo-terminal');
  const openButton=document.getElementById('cwo-terminal-open');
  const closeButton=document.getElementById('cwo-terminal-close');
  const form=document.getElementById('cwo-terminal-form');
  const input=document.getElementById('cwo-terminal-input');
  const output=document.getElementById('cwo-terminal-output');
  if(!panel||!openButton||!closeButton||!form||!input||!output)return;
  const history=[];
  let historyIndex=0;
  const routes={
    home:{label:'Core / Home',target:'home'},
    core:{label:'Core / Home',target:'home'},
    threatscape:{label:'Threatscape',target:'domains'},
    threats:{label:'Threatscape',target:'domains'},
    domains:{label:'Threatscape',target:'domains'},
    explore:{label:'Explore / Many Frontiers',target:'programs'},
    programs:{label:'Explore / Many Frontiers',target:'programs'},
    divisions:{label:'CWO Divisions',target:'divisions'},
    network:{label:'Network / Collaborations',target:'network'},
    collaborations:{label:'Network / Collaborations',target:'network'},
    about:{label:'About CWO',target:'about'},
    events:{label:'Events & Legacy',target:'events'},
    intel:{label:'Threat Intelligence',target:'threat-intelligence'},
    intelligence:{label:'Threat Intelligence',target:'threat-intelligence'}
  };
  function line(text,kind){
    const p=document.createElement('p');
    p.className='cwo-terminal-line'+(kind?' '+kind:'');
    p.textContent=text;
    output.appendChild(p);
    output.scrollTop=output.scrollHeight;
  }
  function openPanel(){
    panel.classList.add('is-open');panel.setAttribute('aria-hidden','false');
    openButton.setAttribute('aria-expanded','true');input.focus();
  }
  function closePanel(){
    panel.classList.remove('is-open');panel.setAttribute('aria-hidden','true');
    openButton.setAttribute('aria-expanded','false');openButton.focus();
  }
  function navigate(key){
    const route=routes[key];
    if(!route){line('Unknown destination: '+key+'. Type "routes" to list destinations.','cwo-terminal-error');return;}
    const button=document.querySelector('#main-nav [data-scene-destination="'+route.target+'"]');
    if(button){button.click();line('Opened '+route.label+'.','cwo-terminal-success');return;}
    const section=document.querySelector('[data-scene-destination="'+route.target+'"]');
    if(section){section.click();line('Opened '+route.label+'.','cwo-terminal-success');return;}
    line('Destination is currently unavailable.','cwo-terminal-error');
  }
  function run(raw){
    const value=raw.trim();
    if(!value)return;
    line('› '+value,'cwo-terminal-command');
    const parts=value.toLowerCase().split(/\s+/);
    const command=parts[0],arg=parts.slice(1).join(' ');
    if(command==='help'||command==='--help'||command==='-h'){
      line('SUPPORTED COMMANDS','cwo-terminal-success');
      line('help                Show this help');
      line('routes              List website destinations');
      line('open <destination>  Navigate to a CWO page');
      line('goto <destination>  Same as open');
      line('status              Show website interface status');
      line('whoami              Show current interface identity');
      line('scan                Refresh the threat panel animation');
      line('clear               Clear terminal output');
      line('close               Close this terminal');
      line('Note: commands control the website only; this is not an operating-system shell.','cwo-terminal-muted');
    }else if(command==='routes'||command==='ls'){
      line('home · threatscape · explore · divisions · network · about · events · intel','cwo-terminal-success');
    }else if(command==='open'||command==='goto'||command==='cd'){
      if(!arg){line('Usage: open <destination>','cwo-terminal-error');return;}
      navigate(arg.replace(/^\//,'').replace(/^#/,'')); 
    }else if(command==='status'){
      const active=document.querySelector('.experience-scene.is-active');
      line('CWO WEBSITE: ONLINE');
      line('ACTIVE SCENE: '+((active&&active.dataset.sceneDestination)||'unknown').toUpperCase(),'cwo-terminal-success');
      line('INTERFACE: LOCAL COMMAND MODE');
    }else if(command==='whoami'){
      line('visitor@cwo-site');
      line('Role: website visitor · Scope: public CWO interface');
    }else if(command==='scan'){
      const map=document.querySelector('#domains .world-map-panel');
      if(map){map.classList.remove('is-rescanning');void map.offsetWidth;map.classList.add('is-rescanning');}
      line('Threat panel refreshed. Global signal scan restarted.','cwo-terminal-success');
    }else if(command==='clear'||command==='cls'){
      output.replaceChildren();
    }else if(command==='close'||command==='exit'){
      closePanel();
    }else if(command==='open'){
      line('Use "open <destination>" to navigate.','cwo-terminal-error');
    }else{
      line('Command not found: '+command+'. Type "help" for supported commands.','cwo-terminal-error');
    }
  }
  openButton.addEventListener('click',function(){if(panel.classList.contains('is-open'))closePanel();else openPanel();});
  closeButton.addEventListener('click',closePanel);
  form.addEventListener('submit',function(event){
    event.preventDefault();
    const value=input.value;
    if(value.trim()){history.push(value);historyIndex=history.length;run(value);}
    input.value='';
  });
  input.addEventListener('keydown',function(event){
    if(event.key==='ArrowUp'){event.preventDefault();if(historyIndex>0){historyIndex--;input.value=history[historyIndex]||'';}}
    else if(event.key==='ArrowDown'){event.preventDefault();if(historyIndex<history.length-1){historyIndex++;input.value=history[historyIndex]||'';}else{historyIndex=history.length;input.value='';}}
    else if(event.key==='Escape'){closePanel();}
  });
  document.addEventListener('keydown',function(event){
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openPanel();}
    if(event.key==='Escape'&&panel.classList.contains('is-open'))closePanel();
  });
  line('Ready. Try: open threatscape · open explore · open network','cwo-terminal-muted');
})();