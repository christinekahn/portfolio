(function () {
  var prefills = {
    'multi-agent': {
      subject: 'Skill inquiry: Multi-Agent Workflow Design',
      message: "Hi Christine — I'm interested in the Multi-Agent Workflow Design pattern from your Skill Marketplace. We have a multi-step process I'd like to talk about running with coordinated AI agents."
    },
    'rapid-ai': {
      subject: 'Skill inquiry: 0→1 Rapid AI Integration Playbook',
      message: "Hi Christine — I'd like to talk about your 0→1 Rapid AI Integration Playbook. We're working toward shipping an AI integration and want to move fast without breaking things."
    },
    'resiliency': {
      subject: 'Skill inquiry: Active/Active Resiliency Blueprint',
      message: "Hi Christine — I'm interested in your Active/Active Resiliency Blueprint. I'd like to talk about our disaster-recovery posture and recovery-time requirements."
    },
    'governance': {
      subject: 'Skill inquiry: Cross-Team Governance Model',
      message: "Hi Christine — I'd like to talk about your Cross-Team Governance Model. We have a multi-team initiative that needs clearer decision rights and escalation paths."
    },
    'ai-governance': {
      subject: 'Skill inquiry: AI Risk Tiering & Audit-Agent Framework',
      message: "Hi Christine — I'd like to talk about your AI Governance Agent Kit / Risk Tiering framework. We have AI use cases live (or coming) and want a real tiering and review process, not just a policy doc."
    },
    'ai-training': {
      subject: 'Skill inquiry: AI Fluency Enablement Program',
      message: "Hi Christine — I'm interested in your AI Fluency Enablement Program. I'd like to talk about building hands-on AI skills across our team."
    },
    'working-session': {
      subject: 'Engagement inquiry: Working Session',
      message: "Hi Christine — I'd like to set up a working session to apply one of your skills to a problem my team is facing. Here's what we're working on:"
    },
    'applied-sprint': {
      subject: 'Engagement inquiry: Applied Sprint',
      message: "Hi Christine — I'm interested in a 2–4 week applied sprint on a live initiative. Here's the problem we'd want to point it at:"
    },
    'fractional': {
      subject: 'Engagement inquiry: Fractional Partnership',
      message: "Hi Christine — I'd like to talk about ongoing fractional program leadership, 1–3 days a week. Here's our situation:"
    },
    'skills': {
      subject: 'Skill Marketplace inquiry',
      message: "Hi Christine — I found your Skill Marketplace and would like to talk about bringing one of your skills to my team."
    },
    'voice-pack': {
      subject: 'Vocal samples: Voice Pack Vol. 1',
      message: "Hi Christine — I'd like to buy Voice Pack Vol. 1 (spoken word). Here's what I'm working on:"
    },
    'custom-vocals': {
      subject: 'Vocal samples: custom pack commission',
      message: "Hi Christine — I'd like to commission a custom vocal pack. Here's the vibe, key, and tempo I'm after:"
    }
  };
  var interest = new URLSearchParams(window.location.search).get('interest');
  var p = interest && prefills[interest];
  if (!p) return;
  document.getElementById('message').value = p.message;
  document.querySelector('input[name="_subject"]').value = p.subject;
  document.getElementById('name').focus({ preventScroll: true });
})();
