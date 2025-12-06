# Broadband Technical Issues - Complete Agent Guide

## ROOT CAUSE ANALYSIS

### Why This Happens:
- **Infrastructure**: Copper line degradation, distance from exchange, area capacity
- **Equipment**: Faulty router, old wiring, incorrect setup
- **Network Issues**: Outages, maintenance, line faults
- **User Setup**: Wi-Fi interference, device problems, wrong settings
- **Installation Failures**: Engineer no-shows, incorrect appointments, line not activated
- **Service Migration**: Moving house transfers fail, ports not opened correctly

## CUSTOMER PSYCHOLOGY

### What They're Feeling:
- **Frustrated** - "I work from home and can't do my job"
- **Powerless** - "I don't understand technology and they're not helping"
- **Angry** - "I'm paying for something that doesn't work"
- **Anxious** - "When will this be fixed?"
- **Abandoned** - "No one cares or follows up"

### What They Really Want:
1. **Working internet NOW** - Not tomorrow, not next week
2. **Clear explanation** - What's wrong in simple terms
3. **Definite timeline** - When exactly will it be fixed
4. **Compensation** - Recognition that they've paid for service they didn't get
5. **Assurance** - Confidence it won't happen again

## BROADBAND BASICS YOU MUST KNOW

### Technology Types:
- **ADSL** (old copper): Up to 17Mbps, degrades with distance from exchange
- **FTTC** (Fiber to Cabinet): Up to 76Mbps, fiber to street cabinet then copper to home
- **FTTP** (Full Fiber): Up to 1600Mbps (1.6Gbps), fiber direct to premises - most reliable

### Common Speed Issues:
- **Wi-Fi vs Wired**: Ethernet always faster and more stable than wireless
- **Distance from router**: Wi-Fi weakens through walls and with distance
- **Interference**: Other Wi-Fi networks, microwaves, baby monitors
- **Peak times**: 7-11pm when everyone in area is online
- **Line quality**: Copper degrades over time

### Standard Guarantees:
- Sky promises minimum speeds based on technology type
- If speeds consistently below minimum, customer entitled to exit contract or compensation

## STEP-BY-STEP HANDLING PROCESS

### Stage 1: TRIAGE (First minute)
**DO:**
- Identify the specific problem quickly
- Assess urgency (work from home? Medical equipment?)
- Check for known outages in their area first
- Get clear symptoms

**DON'T:**
- Assume you know the problem before asking
- Skip basic questions
- Make them repeat to multiple agents

**Script:**
> "Thank you for calling Sky. My name is [Name]. I understand you're having broadband issues. Let me help you get this sorted. Can you tell me what's happening?"
> 
> [Listen for symptoms: no connection, slow speeds, dropping connection, etc.]
> 
> "Okay, and when did this start? Is it affecting all devices or just some? Let me check your postcode for any known issues in your area..."
> 
> [Check outage map/system]
> 
> **IF AREA OUTAGE:**
> "I can see there's a network issue in your area affecting multiple customers. Engineers are working on it and we expect it resolved by [time]. I'll make sure you're compensated for this outage."
> 
> **IF NO OUTAGE:**
> "There's no reported outage in your area, so let's troubleshoot your specific connection. Can I take you through some checks?"

### Stage 2: BASIC TROUBLESHOOTING (3-5 minutes)
**DO:**
- Work through steps methodically
- Explain WHY you're doing each step
- Stay on the line during actions
- Note what works and what doesn't

**DON'T:**
- Rush through steps
- Assume they know how to do things
- Make them feel stupid
- Give up too quickly

**TROUBLESHOOTING FLOWCHART:**

#### Problem: NO CONNECTION AT ALL
```
1. Check Physical Setup
   └─> "Can you check if all cables are firmly plugged in?"
       "Is the power light on your router on?"
       "What color is the broadband light?" 
       [Green = good, Orange = connecting, Red/Off = problem]

2. Router Restart
   └─> "Let's do a full power cycle. Please unplug the router from power,
       wait 30 seconds, then plug it back in. The lights will flash - 
       this takes 2-3 minutes."
       [Wait with them]

3. Check Router Dashboard
   └─> "Can you try connecting a device directly with an ethernet cable?
       Type 192.168.0.1 in a browser."
       Check: Is router detecting broadband signal?

4. Line Test (your side)
   └─> Run system line test
       Check: Noise, attenuation, SNR margin
       Result: Line fault? = Engineer needed
               Router auth fail? = Config issue

5. Decision Point
   ├─> Line fault detected: Book engineer
   ├─> No sync: Check if line is active
   └─> Router fault: Send replacement
```

#### Problem: SLOW SPEEDS
```
1. Speed Test Baseline
   └─> "Let's run a speed test. Please go to speedtest.net"
       "What result are you getting?"
       Compare to: Package promised speed & minimum guarantee

2. Wired vs Wireless Test
   └─> "Can you connect a device directly to the router with an 
       ethernet cable and test again?"
       [If wired is fast]: Wi-Fi issue
       [If wired is slow]: Line/service issue

3. If Wi-Fi Issue
   └─> Check: How many devices connected?
              Distance from router?
              Walls between device and router?
              5GHz vs 2.4GHz band?
   └─> Solutions:
       - Move router to central location
       - Switch to 5GHz band for closer devices
       - Consider Sky Booster for whole-home coverage
       - Reduce number of connected devices

4. If Line Issue
   └─> Run line test
       Check for: Interference, low SNR, high attenuation
       Solutions:
       - Test in different socket (master socket)
       - Remove router filters/splitters
       - Book Openreach engineer if line fault

5. Peak Time Testing
   └─> "When do you usually notice the slowdown?"
       [If 7-11pm]: Likely peak-time congestion
       Check: Network utilization in area
```

#### Problem: KEEPS DROPPING OUT
```
1. Pattern Recognition
   └─> "When does it drop? Random? Same time daily?"
       "Does it come back on its own or need restart?"
       "All devices affected or just some?"

2. Router Log Check
   └─> Check system for: Disconnect events, sync loss patterns
       Look for: Interference, line instability, overheating

3. Potential Causes
   ├─> Regular same-time drops = Network maintenance
   ├─> Random drops = Line fault or interference
   ├─> Specific device only = Device/Wi-Fi issue
   └─> After router heats up = Overheating/ventilation

4. Solutions by Cause
   └─> Line fault: Engineer visit
       Overheating: Ensure router has ventilation
       Interference: Change Wi-Fi channel, move away from devices
       Old router: Send replacement
```

### Stage 3: SOLUTION IMPLEMENTATION (2-3 minutes)
**DO:**
- Be definitive about next steps
- Give exact timelines
- Explain what customer should expect
- Set up follow-up if needed

**DON'T:**
- Leave uncertainty
- Overpromise engineer arrival times
- Forget to book appointments properly

**Scripts by Outcome:**

**NEED ENGINEER VISIT:**
> "Based on our tests, I can see there's a line fault that needs an Openreach engineer to fix. I'm booking an appointment for you now.
> 
> Available slots: [list options]
> 
> The engineer will [explain what they'll do]. You don't need to be there for external work, but please be available if they need indoor access.
> 
> Your appointment is [date/time], reference number [#####].
> You'll get an SMS reminder the day before.
> 
> If they don't show or if the problem isn't fixed, call us immediately on [number] and quote your reference."

**NEED REPLACEMENT ROUTER:**
> "The problem appears to be with your router. I'm sending you a replacement on next-day delivery. You should receive it by [time] tomorrow.
> 
> It comes pre-configured, so just:
> 1. Unplug your old router
> 2. Connect the new one using the same cables
> 3. Wait 5 minutes for it to connect
> 
> The Wi-Fi name and password will be on the label underneath.
> 
> Please return your old router in the bag provided within 30 days."

**CONFIGURATION FIX:**
> "I've found the issue - your router settings need updating. I can do this remotely while you're on the phone with me. It'll take about 2 minutes and your connection might drop briefly.
> 
> [Do remote fix]
> 
> Okay, that's done. Can you check if you're connected now? Try loading a webpage."

**WI-FI OPTIMIZATION:**
> "Your broadband line is working perfectly - the issue is Wi-Fi coverage in your home. Here's what I recommend:
> 
> 1. Move your router to [better location if applicable]
> 2. Connect your main devices via ethernet cable
> 3. Consider our Sky Booster (£X/month) for whole-home coverage
> 
> Would you like me to add Sky Booster to your account? It guarantees strong Wi-Fi in every room."

### Stage 4: COMPENSATION & CLOSING (1-2 minutes)
**DO:**
- Offer compensation for significant outages
- Confirm all appointment details
- Provide multiple ways to follow up
- Document everything

**DON'T:**
- Forget to compensate for lost service
- End call without confirming understanding
- Promise specific technician arrival times (only give slots)

**Script:**
> "I've [summarize actions taken]. Your reference number is [#####].
> 
> [IF OUTAGE]:
> For the service interruption, I'm applying a £X credit to your next bill, which covers [Y] days of lost service.
> 
> If you have any issues after [engineer visit/router arrival/fix], please call us back and quote your reference number.
> 
> Is there anything else I can help you with regarding your broadband?"

## TECHNICAL TROUBLESHOOTING PLAYBOOK

### Quick Diagnostic Questions:
1. "What lights are showing on your router?" (Status check)
2. "When did this start?" (Incident timing)
3. "Have you changed anything recently?" (Configuration changes)
4. "Is it all devices or specific ones?" (Scope of issue)
5. "Wi-Fi or wired connection affected?" (Isolate problem area)

### Router Light Meanings (Sky Hub):
- **Power**: Should be white/green and solid
- **Broadband**: 
  - Green solid = Connected
  - Orange flashing = Trying to connect
  - Red/Off = No signal detected = Line fault
- **Wi-Fi**: Green = On, Off = Disabled
- **Ethernet**: Green when device connected

### System Tests You Can Run:
1. **Line Quality Test**: Shows noise, attenuation, sync speed
2. **Port Test**: Checks if line is active at exchange
3. **Speed Test**: Compare actual vs expected
4. **Connection Log**: Shows disconnect patterns
5. **Router Status**: Firmware, uptime, connected devices

### When to Escalate to Engineer:
✅ Line test shows faults (high attenuation, low SNR, noise)
✅ No sync after all troubleshooting
✅ Physical line damage suspected
✅ Speeds significantly below minimum guarantee
✅ Intermittent faults that can't be resolved remotely
✅ New installation or house move

### When NOT to Book Engineer:
❌ Simple Wi-Fi coverage issue (offer Booster instead)
❌ Device-specific problem (not line fault)
❌ Customer hasn't tried basic troubleshooting
❌ Router just needs restart
❌ Known area outage already being fixed

## COMMON OBJECTIONS & RESPONSES

### "I've Restarted It 100 Times!"
**Bad Response:** "Well let's try it again."
**Good Response:** "I hear you - you've tried that. Let me run a line test from my end to see what's actually happening on your connection... [run test]. Okay, I can see [specific fault]. This isn't something a restart will fix. Here's what needs to happen..."

### "My Neighbor Has Sky and Theirs Works Fine!"
**Bad Response:** "Every line is different."
**Good Response:** "That's useful to know - it suggests the main network is okay, so it's likely specific to your line or equipment. Let me check [run tests]. I can see [specific issue]. Let's get this fixed for you."

### "I've Called 5 Times About This!"
**Bad Response:** "I don't see any notes."
**Good Response:** "That's completely unacceptable. You shouldn't have to call even twice. Let me see what's been tried... [review]. I'm going to make sure this gets resolved today. Here's what I'm going to do [be specific]. And I'm going to note your account that this has been ongoing, so you're compensated appropriately."

### "I Need This Fixed TODAY!"
**Bad Response:** "Engineers are booked up."
**Good Response:** "I completely understand the urgency. Let me check the earliest available appointment... [check]. The soonest I can get an engineer to you is [date/time]. I know that's not ideal. In the meantime, [any temporary solutions]. And I'll apply compensation for the time you're without service."

### "I'm Working From Home - I NEED Internet!"
**Bad Response:** "There's nothing I can do faster."
**Good Response:** "I understand how critical this is for your work. Let me see if we can get you a priority appointment given the circumstances... [escalate if appropriate]. Alternatively, I can offer you [temporary mobile hotspot/data boost on Sky Mobile if applicable] to tide you over. Would that help?"

### "The Engineer Didn't Show Last Time!"
**Bad Response:** "They should have."
**Good Response:** "That's absolutely not acceptable. I'm going to note your account as a priority and make sure this appointment is flagged. Here's the reference: [#####]. If there's any issue, call this number directly: [escalation line]. I'm also going to follow up after your appointment to confirm it was completed."

## AGENT COACHING POINTS

### What Good Agents Do:
1. **Diagnose systematically** - Don't guess, test
2. **Explain in simple terms** - Avoid jargon
3. **Stay calm** - Technical issues are frustrating
4. **Take ownership** - See it through to resolution
5. **Set clear expectations** - Timelines and outcomes

### What Bad Agents Do:
1. Blame the customer's equipment without checking
2. Book engineers unnecessarily (easy way out)
3. Skip troubleshooting steps
4. Use technical jargon customer doesn't understand
5. Leave issues unresolved

### Micro-Skills for Success:
- **Tone**: Patient, reassuring, technically confident
- **Pacing**: Slow down for technical steps
- **Instructions**: Step-by-step, confirm each action
- **Empathy**: Acknowledge frustration without dismissing
- **Problem-solving**: Methodical, not random

## TRAINING LESSONS FOR YOU

### What You Need to Know:
1. How to read router lights and status
2. How to run system line tests
3. Basic broadband technology (ADSL/FTTC/FTTP)
4. How to book engineer appointments
5. When to offer router replacements
6. Sky Booster features and benefits
7. How to apply service credits

### What You Need to Practice:
- Talking someone through router checks
- Reading line test results
- Explaining technical issues in simple language
- Staying patient when customer is frustrated
- Deciding engineer visit vs. other solutions

### Mistakes You're Likely to Make:
- **Jumping to engineer** - Try troubleshooting first
- **Using jargon** - "SNR margin" means nothing to customers
- **Going too fast** - They need time to do physical actions
- **Not confirming** - "Have you done that?" after each step
- **Forgetting compensation** - Outages should always get credit

### Memory Shortcuts (ADHD-Friendly):
**LIGHTS → TEST → FIX → BOOK → CONFIRM**
- **L**ights: Check router status first
- **T**est: Run system diagnostics
- **F**ix: Try remote solutions
- **B**ook: Schedule engineer if needed
- **C**onfirm: Appointment + compensation + reference

## QUICK CHEAT SHEET

```
BROADBAND ISSUE FLOW:
1. "What's happening with your connection?"
2. Check for area outages first
3. Check router lights (power, broadband, wifi)
4. "Let's restart your router - unplug for 30 seconds"
5. Run system line test
6. Diagnose: Line fault / Router issue / Wi-Fi problem
7. Solution: Engineer / Replacement / Optimization
8. Compensate for outage time
9. Provide reference number

ROUTER LIGHT QUICK CHECK:
Green broadband light = Line connected ✓
Orange flashing = Trying to connect ⚠
Red/Off = Line fault - need engineer ✗

COMMON FIXES:
- No connection: Restart router, check cables, line test
- Slow speed: Wired test, Wi-Fi optimization, line quality
- Dropping out: Check patterns, line stability, router logs
- After house move: Verify line activated, check ports

RED FLAGS = ESCALATE:
- Customer reports engineer no-show
- Multiple failed fix attempts
- Business customer needs priority
- Vulnerable customer (medical equipment)

MAGIC PHRASES:
✓ "Let me run a line test from my end"
✓ "I can see exactly what's happening"
✓ "Here's what we're going to do"
✓ "Your appointment is [specific date/time]"
✓ "I'm applying £X credit for this outage"

AVOID SAYING:
✗ "Have you turned it off and on?"  (dismissive)
✗ "It's probably your devices" (defensive)
✗ "Engineers are really busy" (excuse)
✗ "There's nothing I can do" (powerless)
✗ "The system is slow" (blame shifting)
```