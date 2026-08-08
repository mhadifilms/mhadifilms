import { dateFromNow, isoDate } from "./domain.js";

const now = () => new Date().toISOString();
const person = (id, name, role, department, color, weeklyCapacity = 40) => ({ id, name, role, department, color, weeklyCapacity, active: true });

export function createSeedState() {
  const people = [
    person("person_maya", "Maya Chen", "Producer", "Production", "#c9f36b", 40),
    person("person_owen", "Owen Brooks", "VFX Supervisor", "Supervision", "#73d6df", 32),
    person("person_priya", "Priya Shah", "Compositor", "Compositing", "#aa96ff", 40),
    person("person_lucas", "Lucas Moretti", "CG Lead", "CG", "#ff8d73", 36),
    person("person_noah", "Noah Williams", "Editor", "Editorial", "#f4c96b", 40),
    person("person_sam", "Sam Rivera", "Client", "Client", "#91a6bd", 24),
  ];

  const project = {
    id: "project_nebula",
    name: "Nebula / Season 01",
    code: "NEBULA",
    type: "Episodic VFX",
    status: "active",
    startDate: dateFromNow(-42),
    endDate: dateFromNow(88),
    description: "A ten-episode science-fiction series with an ambitious practical + CG pipeline.",
    color: "#c9f36b",
    thumbnail: "nebula",
  };

  const sequences = [
    { id: "seq_010", name: "The Arrival", code: "SQ010", episode: "EP01" },
    { id: "seq_020", name: "Under the Ice", code: "SQ020", episode: "EP01" },
    { id: "seq_030", name: "Signal Lost", code: "SQ030", episode: "EP02" },
    { id: "seq_040", name: "The Long Night", code: "SQ040", episode: "EP02" },
  ];

  const shots = [
    { id: "shot_010_010", code: "010_010", name: "Landing wide", sequenceId: "seq_010", episode: "EP01", status: "approved", frameIn: 1001, frameOut: 1120, dueDate: dateFromNow(-4), ownerId: "person_owen", taskIds: ["task_010_010_comp", "task_010_010_final"], versionIds: ["version_010_010_v12", "version_010_010_v13"], tags: ["hero", "final"], description: "First reveal of the ice shelf and the landing craft.", color: "#73d6df" },
    { id: "shot_010_020", code: "010_020", name: "Craft descent", sequenceId: "seq_010", episode: "EP01", status: "review", frameIn: 1001, frameOut: 1088, dueDate: dateFromNow(2), ownerId: "person_priya", taskIds: ["task_010_020_comp", "task_010_020_review"], versionIds: ["version_010_020_v08"], tags: ["client-review"], description: "Atmospheric descent with interactive snow light.", color: "#aa96ff" },
    { id: "shot_010_030", code: "010_030", name: "Boots on ice", sequenceId: "seq_010", episode: "EP01", status: "ip", frameIn: 1001, frameOut: 1060, dueDate: dateFromNow(7), ownerId: "person_lucas", taskIds: ["task_010_030_layout", "task_010_030_fx", "task_010_030_comp"], versionIds: ["version_010_030_v05"], tags: ["fx"], description: "Close detail of the suit interacting with blowing ice.", color: "#ff8d73" },
    { id: "shot_010_040", code: "010_040", name: "Signal flare", sequenceId: "seq_010", episode: "EP01", status: "ready", frameIn: 1001, frameOut: 1150, dueDate: dateFromNow(12), ownerId: "person_owen", taskIds: ["task_010_040_layout"], versionIds: [], tags: ["new"], description: "Handheld beacon reveals the distant structure.", color: "#f4c96b" },
    { id: "shot_020_010", code: "020_010", name: "Cave entrance", sequenceId: "seq_020", episode: "EP01", status: "approved", frameIn: 1001, frameOut: 1210, dueDate: dateFromNow(-9), ownerId: "person_lucas", taskIds: ["task_020_010_comp"], versionIds: ["version_020_010_v17"], tags: ["hero", "final"], description: "The explorers enter a bioluminescent cave.", color: "#c9f36b" },
    { id: "shot_020_020", code: "020_020", name: "Wall texture", sequenceId: "seq_020", episode: "EP01", status: "hold", frameIn: 1001, frameOut: 1098, dueDate: dateFromNow(4), ownerId: "person_priya", taskIds: ["task_020_020_texture", "task_020_020_comp"], versionIds: ["version_020_020_v03"], tags: ["hold", "client-note"], description: "Macro texture plate for the cave wall.", color: "#ff8d73" },
    { id: "shot_020_030", code: "020_030", name: "Glow reveal", sequenceId: "seq_020", episode: "EP01", status: "review", frameIn: 1001, frameOut: 1168, dueDate: dateFromNow(1), ownerId: "person_priya", taskIds: ["task_020_030_comp", "task_020_030_review"], versionIds: ["version_020_030_v09"], tags: ["dailies"], description: "A slow reveal of the cave’s internal light source.", color: "#73d6df" },
    { id: "shot_030_010", code: "030_010", name: "Control room", sequenceId: "seq_030", episode: "EP02", status: "ip", frameIn: 1001, frameOut: 1260, dueDate: dateFromNow(16), ownerId: "person_lucas", taskIds: ["task_030_010_layout", "task_030_010_lighting"], versionIds: ["version_030_010_v02"], tags: ["layout"], description: "The station loses power while the signal repeats.", color: "#aa96ff" },
    { id: "shot_030_020", code: "030_020", name: "Monitor insert", sequenceId: "seq_030", episode: "EP02", status: "ready", frameIn: 1001, frameOut: 1064, dueDate: dateFromNow(20), ownerId: "person_priya", taskIds: [], versionIds: [], tags: ["new"], description: "UI insert with the decoded transmission.", color: "#f4c96b" },
    { id: "shot_040_010", code: "040_010", name: "Night exterior", sequenceId: "seq_040", episode: "EP02", status: "review", frameIn: 1001, frameOut: 1310, dueDate: dateFromNow(9), ownerId: "person_owen", taskIds: ["task_040_010_fx", "task_040_010_comp"], versionIds: ["version_040_010_v11"], tags: ["review"], description: "The outpost exterior under a magnetic storm.", color: "#73d6df" },
    { id: "shot_040_020", code: "040_020", name: "Aurora detail", sequenceId: "seq_040", episode: "EP02", status: "ip", frameIn: 1001, frameOut: 1045, dueDate: dateFromNow(22), ownerId: "person_lucas", taskIds: ["task_040_020_fx"], versionIds: ["version_040_020_v04"], tags: ["fx"], description: "Atmospheric detail for the storm’s peak.", color: "#aa96ff" },
    { id: "shot_040_030", code: "040_030", name: "Final transmission", sequenceId: "seq_040", episode: "EP02", status: "ready", frameIn: 1001, frameOut: 1110, dueDate: dateFromNow(29), ownerId: "person_owen", taskIds: [], versionIds: [], tags: ["new"], description: "The final image before the cut to black.", color: "#f4c96b" },
  ];

  const assets = [
    { id: "asset_icecraft", code: "AST_ICECRAFT", name: "Icebreaker craft", type: "Vehicle", status: "approved", ownerId: "person_lucas", taskIds: ["task_asset_icecraft_model", "task_asset_icecraft_look"], versionIds: ["version_asset_icecraft_v06"], linkedShotIds: ["shot_010_010", "shot_010_020"], tags: ["hero", "library"], color: "#73d6df" },
    { id: "asset_exosuit", code: "AST_EXOSUIT", name: "Explorer exosuit", type: "Character", status: "ip", ownerId: "person_lucas", taskIds: ["task_asset_exosuit_rig", "task_asset_exosuit_look"], versionIds: ["version_asset_exosuit_v04"], linkedShotIds: ["shot_010_030"], tags: ["hero"], color: "#aa96ff" },
    { id: "asset_cave", code: "AST_CAVE", name: "Bioluminescent cave", type: "Environment", status: "review", ownerId: "person_priya", taskIds: ["task_asset_cave_set", "task_asset_cave_light"], versionIds: ["version_asset_cave_v08"], linkedShotIds: ["shot_020_010", "shot_020_020", "shot_020_030"], tags: ["environment"], color: "#c9f36b" },
    { id: "asset_station", code: "AST_STATION", name: "Research station", type: "Environment", status: "ip", ownerId: "person_lucas", taskIds: ["task_asset_station_layout"], versionIds: ["version_asset_station_v03"], linkedShotIds: ["shot_030_010"], tags: ["environment"], color: "#f4c96b" },
    { id: "asset_beacon", code: "AST_BEACON", name: "Signal beacon", type: "Prop", status: "ready", ownerId: "person_priya", taskIds: [], versionIds: [], linkedShotIds: ["shot_010_040"], tags: ["prop"], color: "#ff8d73" },
    { id: "asset_aurora", code: "AST_AURORA", name: "Magnetic aurora", type: "FX", status: "review", ownerId: "person_lucas", taskIds: ["task_asset_aurora_fx"], versionIds: ["version_asset_aurora_v05"], linkedShotIds: ["shot_040_010", "shot_040_020"], tags: ["fx", "library"], color: "#aa96ff" },
  ];

  const tasks = [
    { id: "task_010_010_comp", name: "Final composite", code: "010_010-COMP", parentType: "Shot", parentId: "shot_010_010", step: "Compositing", assigneeId: "person_priya", status: "done", startDate: dateFromNow(-18), dueDate: dateFromNow(-5), duration: 4, bidHours: 8, loggedHours: 8, priority: "high", description: "Balance the snow, craft, and atmosphere passes." },
    { id: "task_010_010_final", name: "Supervisor approval", code: "010_010-SUP", parentType: "Shot", parentId: "shot_010_010", step: "Supervision", assigneeId: "person_owen", status: "done", startDate: dateFromNow(-5), dueDate: dateFromNow(-4), duration: 1, bidHours: 2, loggedHours: 1.5, priority: "high", description: "Final sign-off before editorial turnover." },
    { id: "task_010_020_comp", name: "Descent composite", code: "010_020-COMP", parentType: "Shot", parentId: "shot_010_020", step: "Compositing", assigneeId: "person_priya", status: "review", startDate: dateFromNow(-4), dueDate: dateFromNow(1), duration: 3, bidHours: 12, loggedHours: 10, priority: "high", description: "Integrate craft into the plate and shape the snow light." },
    { id: "task_010_020_review", name: "Dailies review", code: "010_020-REV", parentType: "Shot", parentId: "shot_010_020", step: "Review", assigneeId: "person_owen", status: "queued", startDate: dateFromNow(1), dueDate: dateFromNow(2), duration: 1, bidHours: 2, loggedHours: 0, priority: "high", description: "Review the v08 submission with the director." },
    { id: "task_010_030_layout", name: "Layout pass", code: "010_030-LAY", parentType: "Shot", parentId: "shot_010_030", step: "Layout", assigneeId: "person_lucas", status: "done", startDate: dateFromNow(-10), dueDate: dateFromNow(-1), duration: 5, bidHours: 10, loggedHours: 9, priority: "normal", description: "Lock camera and body mechanics." },
    { id: "task_010_030_fx", name: "Ice interaction FX", code: "010_030-FX", parentType: "Shot", parentId: "shot_010_030", step: "FX", assigneeId: "person_lucas", status: "ip", startDate: dateFromNow(-1), dueDate: dateFromNow(5), duration: 4, bidHours: 16, loggedHours: 8, priority: "high", description: "Build the foot-contact and blowing ice interaction." },
    { id: "task_010_030_comp", name: "Suit comp", code: "010_030-COMP", parentType: "Shot", parentId: "shot_010_030", step: "Compositing", assigneeId: "person_priya", status: "queued", startDate: dateFromNow(5), dueDate: dateFromNow(8), duration: 3, bidHours: 10, loggedHours: 0, priority: "normal", description: "Integrate the final FX into the plate." },
    { id: "task_010_040_layout", name: "Beacon layout", code: "010_040-LAY", parentType: "Shot", parentId: "shot_010_040", step: "Layout", assigneeId: "person_lucas", status: "queued", startDate: dateFromNow(7), dueDate: dateFromNow(12), duration: 3, bidHours: 8, loggedHours: 0, priority: "normal", description: "Stage the handheld beacon reveal." },
    { id: "task_020_010_comp", name: "Final cave composite", code: "020_010-COMP", parentType: "Shot", parentId: "shot_020_010", step: "Compositing", assigneeId: "person_priya", status: "done", startDate: dateFromNow(-20), dueDate: dateFromNow(-10), duration: 5, bidHours: 14, loggedHours: 15, priority: "high", description: "Finalize cave atmospherics and grade." },
    { id: "task_020_020_texture", name: "Wall texture retake", code: "020_020-TEX", parentType: "Shot", parentId: "shot_020_020", step: "Texturing", assigneeId: "person_lucas", status: "hold", startDate: dateFromNow(-3), dueDate: dateFromNow(2), duration: 3, bidHours: 12, loggedHours: 5, priority: "high", description: "Waiting on the revised practical scan." },
    { id: "task_020_020_comp", name: "Texture integration", code: "020_020-COMP", parentType: "Shot", parentId: "shot_020_020", step: "Compositing", assigneeId: "person_priya", status: "queued", startDate: dateFromNow(2), dueDate: dateFromNow(6), duration: 4, bidHours: 12, loggedHours: 0, priority: "normal", description: "Integrate the final wall treatment." },
    { id: "task_020_030_comp", name: "Glow composite", code: "020_030-COMP", parentType: "Shot", parentId: "shot_020_030", step: "Compositing", assigneeId: "person_priya", status: "review", startDate: dateFromNow(-2), dueDate: dateFromNow(1), duration: 2, bidHours: 8, loggedHours: 7, priority: "high", description: "Shape the reveal and preserve highlight detail." },
    { id: "task_020_030_review", name: "Director review", code: "020_030-REV", parentType: "Shot", parentId: "shot_020_030", step: "Review", assigneeId: "person_owen", status: "queued", startDate: dateFromNow(1), dueDate: dateFromNow(2), duration: 1, bidHours: 2, loggedHours: 0, priority: "high", description: "Collect director notes on the glow timing." },
    { id: "task_030_010_layout", name: "Control room layout", code: "030_010-LAY", parentType: "Shot", parentId: "shot_030_010", step: "Layout", assigneeId: "person_lucas", status: "ip", startDate: dateFromNow(-2), dueDate: dateFromNow(9), duration: 6, bidHours: 18, loggedHours: 6, priority: "normal", description: "Block the set and monitor positions." },
    { id: "task_030_010_lighting", name: "Power loss lighting", code: "030_010-LGT", parentType: "Shot", parentId: "shot_030_010", step: "Lighting", assigneeId: "person_lucas", status: "queued", startDate: dateFromNow(9), dueDate: dateFromNow(15), duration: 4, bidHours: 14, loggedHours: 0, priority: "normal", description: "Build the practical-to-emergency-light transition." },
    { id: "task_040_010_fx", name: "Magnetic storm FX", code: "040_010-FX", parentType: "Shot", parentId: "shot_040_010", step: "FX", assigneeId: "person_lucas", status: "ip", startDate: dateFromNow(1), dueDate: dateFromNow(7), duration: 5, bidHours: 16, loggedHours: 7, priority: "high", description: "Simulate the storm streaks and exposure hits." },
    { id: "task_040_010_comp", name: "Night exterior comp", code: "040_010-COMP", parentType: "Shot", parentId: "shot_040_010", step: "Compositing", assigneeId: "person_priya", status: "queued", startDate: dateFromNow(7), dueDate: dateFromNow(12), duration: 4, bidHours: 14, loggedHours: 0, priority: "high", description: "Bring the FX and plate together." },
    { id: "task_040_020_fx", name: "Aurora detail", code: "040_020-FX", parentType: "Shot", parentId: "shot_040_020", step: "FX", assigneeId: "person_lucas", status: "ip", startDate: dateFromNow(0), dueDate: dateFromNow(15), duration: 6, bidHours: 20, loggedHours: 10, priority: "normal", description: "Create the close detail and color interaction." },
    { id: "task_asset_icecraft_model", name: "Craft model publish", code: "AST-ICE-MOD", parentType: "Asset", parentId: "asset_icecraft", step: "Modeling", assigneeId: "person_lucas", status: "done", startDate: dateFromNow(-36), dueDate: dateFromNow(-22), duration: 8, bidHours: 28, loggedHours: 30, priority: "high", description: "Publish hero and proxy variants." },
    { id: "task_asset_icecraft_look", name: "Craft lookdev", code: "AST-ICE-LDV", parentType: "Asset", parentId: "asset_icecraft", step: "Lookdev", assigneeId: "person_priya", status: "done", startDate: dateFromNow(-22), dueDate: dateFromNow(-14), duration: 5, bidHours: 18, loggedHours: 16, priority: "normal", description: "Lock shaders and ice wear." },
    { id: "task_asset_exosuit_rig", name: "Suit rig", code: "AST-SUIT-RIG", parentType: "Asset", parentId: "asset_exosuit", step: "Rigging", assigneeId: "person_lucas", status: "ip", startDate: dateFromNow(-4), dueDate: dateFromNow(8), duration: 7, bidHours: 24, loggedHours: 12, priority: "high", description: "Resolve the shoulder deformation before animation." },
    { id: "task_asset_exosuit_look", name: "Suit lookdev", code: "AST-SUIT-LDV", parentType: "Asset", parentId: "asset_exosuit", step: "Lookdev", assigneeId: "person_priya", status: "queued", startDate: dateFromNow(8), dueDate: dateFromNow(15), duration: 5, bidHours: 16, loggedHours: 0, priority: "normal", description: "Build the weathered white material." },
    { id: "task_asset_cave_set", name: "Cave set dressing", code: "AST-CAVE-SET", parentType: "Asset", parentId: "asset_cave", step: "Environment", assigneeId: "person_lucas", status: "done", startDate: dateFromNow(-25), dueDate: dateFromNow(-12), duration: 8, bidHours: 26, loggedHours: 28, priority: "normal", description: "Deliver the first complete set dressing pass." },
    { id: "task_asset_cave_light", name: "Cave light rig", code: "AST-CAVE-LGT", parentType: "Asset", parentId: "asset_cave", step: "Lighting", assigneeId: "person_priya", status: "review", startDate: dateFromNow(-7), dueDate: dateFromNow(3), duration: 5, bidHours: 16, loggedHours: 13, priority: "high", description: "Drive the bioluminescent response with practical references." },
    { id: "task_asset_station_layout", name: "Station layout", code: "AST-STAT-LAY", parentType: "Asset", parentId: "asset_station", step: "Layout", assigneeId: "person_lucas", status: "ip", startDate: dateFromNow(-2), dueDate: dateFromNow(12), duration: 7, bidHours: 24, loggedHours: 9, priority: "normal", description: "Prepare the layout package for episode two." },
    { id: "task_asset_aurora_fx", name: "Aurora FX library", code: "AST-AUR-FX", parentType: "Asset", parentId: "asset_aurora", step: "FX", assigneeId: "person_lucas", status: "review", startDate: dateFromNow(-5), dueDate: dateFromNow(6), duration: 5, bidHours: 18, loggedHours: 14, priority: "high", description: "Create a reusable storm library for the sequence." },
  ];

  const versions = [
    { id: "version_010_010_v12", code: "010_010_v012", name: "Landing wide / v012", parentType: "Shot", parentId: "shot_010_010", taskId: "task_010_010_comp", status: "approved", createdById: "person_priya", reviewerIds: ["person_owen"], versionNumber: 12, frameCount: 120, submittedAt: dateFromNow(-6), viewed: true, mediaKind: "movie", color: "#73d6df", description: "Snow pass and craft integration." },
    { id: "version_010_010_v13", code: "010_010_v013", name: "Landing wide / v013", parentType: "Shot", parentId: "shot_010_010", taskId: "task_010_010_final", status: "final", createdById: "person_priya", reviewerIds: ["person_owen"], versionNumber: 13, frameCount: 120, submittedAt: dateFromNow(-4), viewed: true, mediaKind: "movie", color: "#c9f36b", description: "Final after supervisor approval." },
    { id: "version_010_020_v08", code: "010_020_v008", name: "Craft descent / v008", parentType: "Shot", parentId: "shot_010_020", taskId: "task_010_020_comp", status: "pending", createdById: "person_priya", reviewerIds: ["person_owen"], versionNumber: 8, frameCount: 88, submittedAt: dateFromNow(-1), viewed: false, mediaKind: "movie", color: "#aa96ff", description: "New atmosphere and rim light pass." },
    { id: "version_010_030_v05", code: "010_030_v005", name: "Boots on ice / v005", parentType: "Shot", parentId: "shot_010_030", taskId: "task_010_030_fx", status: "wip", createdById: "person_lucas", reviewerIds: ["person_owen"], versionNumber: 5, frameCount: 60, submittedAt: dateFromNow(-2), viewed: true, mediaKind: "movie", color: "#ff8d73", description: "First FX blocking pass." },
    { id: "version_020_010_v17", code: "020_010_v017", name: "Cave entrance / v017", parentType: "Shot", parentId: "shot_020_010", taskId: "task_020_010_comp", status: "final", createdById: "person_priya", reviewerIds: ["person_owen"], versionNumber: 17, frameCount: 210, submittedAt: dateFromNow(-10), viewed: true, mediaKind: "movie", color: "#c9f36b", description: "Final cave entrance delivery." },
    { id: "version_020_020_v03", code: "020_020_v003", name: "Wall texture / v003", parentType: "Shot", parentId: "shot_020_020", taskId: "task_020_020_texture", status: "changes", createdById: "person_lucas", reviewerIds: ["person_owen"], versionNumber: 3, frameCount: 98, submittedAt: dateFromNow(-3), viewed: false, mediaKind: "movie", color: "#ff8d73", description: "Hold: practical scan mismatch." },
    { id: "version_020_030_v09", code: "020_030_v009", name: "Glow reveal / v009", parentType: "Shot", parentId: "shot_020_030", taskId: "task_020_030_comp", status: "pending", createdById: "person_priya", reviewerIds: ["person_owen"], versionNumber: 9, frameCount: 168, submittedAt: dateFromNow(-1), viewed: false, mediaKind: "movie", color: "#73d6df", description: "Adjusted reveal timing and saturation." },
    { id: "version_040_010_v11", code: "040_010_v011", name: "Night exterior / v011", parentType: "Shot", parentId: "shot_040_010", taskId: "task_040_010_fx", status: "changes", createdById: "person_lucas", reviewerIds: ["person_owen"], versionNumber: 11, frameCount: 310, submittedAt: dateFromNow(-3), viewed: true, mediaKind: "movie", color: "#aa96ff", description: "Notes on storm density and silhouette." },
    { id: "version_040_020_v04", code: "040_020_v004", name: "Aurora detail / v004", parentType: "Shot", parentId: "shot_040_020", taskId: "task_040_020_fx", status: "wip", createdById: "person_lucas", reviewerIds: ["person_owen"], versionNumber: 4, frameCount: 45, submittedAt: dateFromNow(-2), viewed: true, mediaKind: "movie", color: "#aa96ff", description: "Look exploration for the storm peak." },
    { id: "version_asset_icecraft_v06", code: "AST_ICECRAFT_v006", name: "Icebreaker craft / v006", parentType: "Asset", parentId: "asset_icecraft", taskId: "task_asset_icecraft_look", status: "final", createdById: "person_priya", reviewerIds: ["person_owen"], versionNumber: 6, frameCount: 1, submittedAt: dateFromNow(-14), viewed: true, mediaKind: "image", color: "#73d6df", description: "Approved lookdev turntable." },
    { id: "version_asset_exosuit_v04", code: "AST_EXOSUIT_v004", name: "Explorer exosuit / v004", parentType: "Asset", parentId: "asset_exosuit", taskId: "task_asset_exosuit_rig", status: "wip", createdById: "person_lucas", reviewerIds: ["person_owen"], versionNumber: 4, frameCount: 1, submittedAt: dateFromNow(-3), viewed: true, mediaKind: "image", color: "#aa96ff", description: "Rig test with shoulder fix." },
    { id: "version_asset_cave_v08", code: "AST_CAVE_v008", name: "Bioluminescent cave / v008", parentType: "Asset", parentId: "asset_cave", taskId: "task_asset_cave_light", status: "pending", createdById: "person_priya", reviewerIds: ["person_owen"], versionNumber: 8, frameCount: 1, submittedAt: dateFromNow(-2), viewed: false, mediaKind: "image", color: "#c9f36b", description: "Light rig review frame." },
    { id: "version_asset_station_v03", code: "AST_STATION_v003", name: "Research station / v003", parentType: "Asset", parentId: "asset_station", taskId: "task_asset_station_layout", status: "wip", createdById: "person_lucas", reviewerIds: ["person_owen"], versionNumber: 3, frameCount: 1, submittedAt: dateFromNow(-1), viewed: false, mediaKind: "image", color: "#f4c96b", description: "Layout package preview." },
    { id: "version_asset_aurora_v05", code: "AST_AURORA_v005", name: "Magnetic aurora / v005", parentType: "Asset", parentId: "asset_aurora", taskId: "task_asset_aurora_fx", status: "pending", createdById: "person_lucas", reviewerIds: ["person_owen"], versionNumber: 5, frameCount: 1, submittedAt: dateFromNow(-2), viewed: false, mediaKind: "image", color: "#aa96ff", description: "Reusable aurora library preview." },
  ];

  const notes = [
    { id: "note_001", subject: "Snow light is clipping on the left edge", body: "Can we keep the highlight just under peak white for the first reveal? The craft silhouette is working beautifully.", status: "open", authorId: "person_owen", recipientIds: ["person_priya"], entityType: "Version", entityId: "version_010_020_v08", shotId: "shot_010_020", versionId: "version_010_020_v08", createdAt: now(), updatedAt: now(), frame: 1044, replies: [{ id: "reply_001", authorId: "person_priya", body: "On it — I’ll bring a new pass into the next dailies playlist.", createdAt: now() }] },
    { id: "note_002", subject: "Waiting on the practical scan", body: "Keep this shot on hold until the revised wall texture arrives from stage.", status: "in-progress", authorId: "person_owen", recipientIds: ["person_lucas"], entityType: "Shot", entityId: "shot_020_020", shotId: "shot_020_020", versionId: "version_020_020_v03", createdAt: new Date(Date.now() - 86400000 * 1.4).toISOString(), updatedAt: now(), frame: 1018, replies: [] },
    { id: "note_003", subject: "Client approved the cave entrance", body: "Approval recorded against the final cave entrance version. Please prepare the editorial turnover package.", status: "closed", authorId: "person_sam", recipientIds: ["person_maya", "person_owen"], entityType: "Version", entityId: "version_020_010_v17", shotId: "shot_020_010", versionId: "version_020_010_v17", clientNote: true, createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), updatedAt: new Date(Date.now() - 86400000 * 1.8).toISOString(), frame: 1120, replies: [] },
    { id: "note_004", subject: "Storm density feels right", body: "The new storm shape is landing. Let’s carry this density into 040_020 and keep the edge detail readable.", status: "open", authorId: "person_owen", recipientIds: ["person_lucas", "person_priya"], entityType: "Version", entityId: "version_040_010_v11", shotId: "shot_040_010", versionId: "version_040_010_v11", createdAt: new Date(Date.now() - 86400000 * 0.6).toISOString(), updatedAt: now(), frame: 1240, replies: [] },
    { id: "note_005", subject: "Editorial turnover checklist", body: "Cut 03 is ready for the delivery playlist. Confirm handles, frame rate, and latest publish before sending.", status: "open", authorId: "person_maya", recipientIds: ["person_noah"], entityType: "Playlist", entityId: "playlist_delivery", createdAt: new Date(Date.now() - 86400000 * 0.3).toISOString(), updatedAt: now(), replies: [] },
    { id: "note_006", subject: "Rig test looks promising", body: "Shoulder deformation is much cleaner. Please send one more turntable with the backpack attached.", status: "in-progress", authorId: "person_owen", recipientIds: ["person_lucas"], entityType: "Version", entityId: "version_asset_exosuit_v04", createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), updatedAt: now(), replies: [] },
  ];

  const playlists = [
    { id: "playlist_dailies", name: "Dailies / Monday", code: "DL-082", type: "Dailies", ownerId: "person_owen", versionIds: ["version_010_020_v08", "version_020_030_v09", "version_040_010_v11", "version_asset_cave_v08"], shared: true, clientVisible: false, updatedAt: now(), description: "The active supervisor review queue." },
    { id: "playlist_client", name: "Client review / Cut 03", code: "CR-019", type: "Client Review", ownerId: "person_maya", versionIds: ["version_010_010_v13", "version_020_010_v17", "version_010_020_v08"], shared: true, clientVisible: true, expiry: dateFromNow(9), updatedAt: now(), description: "External review with approval and comments enabled." },
    { id: "playlist_delivery", name: "Editorial turnover / EP01", code: "DEL-004", type: "Delivery", ownerId: "person_noah", versionIds: ["version_010_010_v13", "version_020_010_v17"], shared: false, clientVisible: false, updatedAt: now(), description: "Approved versions for the editorial package." },
  ];

  const phases = [
    { id: "phase_ep01", name: "Episode 01 / shot production", projectId: project.id, startDate: dateFromNow(-34), endDate: dateFromNow(18), color: "#73d6df", status: "active" },
    { id: "phase_ep01_review", name: "Episode 01 / client review", projectId: project.id, startDate: dateFromNow(6), endDate: dateFromNow(28), color: "#aa96ff", status: "active" },
    { id: "phase_ep02", name: "Episode 02 / look development", projectId: project.id, startDate: dateFromNow(4), endDate: dateFromNow(50), color: "#f4c96b", status: "active" },
    { id: "phase_delivery", name: "EP01 / editorial turnover", projectId: project.id, startDate: dateFromNow(16), endDate: dateFromNow(33), color: "#c9f36b", status: "queued" },
  ];

  const milestones = [
    { id: "milestone_dailies", name: "Monday dailies", date: dateFromNow(1), phaseId: "phase_ep01_review", color: "#aa96ff" },
    { id: "milestone_client", name: "Client review opens", date: dateFromNow(6), phaseId: "phase_ep01_review", color: "#ff8d73" },
    { id: "milestone_ep01", name: "EP01 picture lock", date: dateFromNow(28), phaseId: "phase_delivery", color: "#c9f36b" },
  ];

  const bookings = [
    { id: "booking_owen", personId: "person_owen", projectId: project.id, startDate: dateFromNow(-2), endDate: dateFromNow(18), percent: 80, type: "Project" },
    { id: "booking_priya", personId: "person_priya", projectId: project.id, startDate: dateFromNow(-10), endDate: dateFromNow(26), percent: 100, type: "Project" },
    { id: "booking_lucas", personId: "person_lucas", projectId: project.id, startDate: dateFromNow(-8), endDate: dateFromNow(40), percent: 90, type: "Project" },
    { id: "booking_noah", personId: "person_noah", projectId: project.id, startDate: dateFromNow(8), endDate: dateFromNow(33), percent: 60, type: "Project" },
    { id: "booking_lucas_vacation", personId: "person_lucas", projectId: project.id, startDate: dateFromNow(9), endDate: dateFromNow(11), percent: 100, type: "Vacation" },
  ];

  const departments = [
    { id: "dept_production", name: "Production", code: "PROD", color: "#c9f36b" },
    { id: "dept_supervision", name: "Supervision", code: "SUP", color: "#73d6df" },
    { id: "dept_compositing", name: "Compositing", code: "COMP", color: "#aa96ff" },
    { id: "dept_cg", name: "CG", code: "CG", color: "#ff8d73" },
    { id: "dept_editorial", name: "Editorial", code: "EDIT", color: "#f4c96b" },
  ];

  const groups = [
    { id: "group_supervision", name: "Supervision", memberIds: ["person_owen", "person_maya"] },
    { id: "group_comp", name: "Compositing", memberIds: ["person_priya"] },
    { id: "group_cg", name: "CG", memberIds: ["person_lucas"] },
    { id: "group_client", name: "Client reviewers", memberIds: ["person_sam"] },
  ];

  const clientUsers = [
    { id: "client_sam", name: "Sam Rivera", email: "sam@example.test", company: "Nebula Network", active: true, groupIds: ["group_client"] },
  ];

  const taskTemplates = [
    { id: "template_shot_vfx", name: "Shot · VFX standard", code: "SHOT_VFX", description: "Layout through final supervision pipeline.", defaultFor: ["Shot"], restricted: false, tasks: [
      { name: "Layout", step: "Layout", duration: 2, bidHours: 8, dependencyIndexes: [] },
      { name: "Animation / FX", step: "FX", duration: 4, bidHours: 16, dependencyIndexes: [0] },
      { name: "Composite", step: "Compositing", duration: 3, bidHours: 12, dependencyIndexes: [1] },
      { name: "Supervisor approval", step: "Supervision", duration: 1, bidHours: 2, dependencyIndexes: [2] },
    ] },
    { id: "template_asset_lookdev", name: "Asset · Lookdev", code: "ASSET_LOOKDEV", description: "Reusable asset look-development pipeline.", defaultFor: ["Asset"], restricted: false, tasks: [
      { name: "Model / prep", step: "Modeling", duration: 5, bidHours: 20, dependencyIndexes: [] },
      { name: "Lookdev", step: "Texturing", duration: 4, bidHours: 16, dependencyIndexes: [0] },
      { name: "Lighting review", step: "Lighting", duration: 2, bidHours: 8, dependencyIndexes: [1] },
    ] },
  ];

  const cutItems = [
    { id: "cutitem_001", cutId: "cut_003", order: 1, shotId: "shot_010_010", versionId: "version_010_010_v13", shotCode: "010_010", sourceIn: "00:00:00:00", sourceOut: "00:00:04:02", recordIn: "01:00:00:00", recordOut: "01:00:04:02", recordInFrame: 86400, recordOutFrame: 86498, duration: 98, transition: "C" },
    { id: "cutitem_002", cutId: "cut_003", order: 2, shotId: "shot_010_020", versionId: "version_010_020_v08", shotCode: "010_020", sourceIn: "00:00:12:18", sourceOut: "00:00:16:18", recordIn: "01:00:04:02", recordOut: "01:00:08:02", recordInFrame: 86498, recordOutFrame: 86594, duration: 96, transition: "C" },
    { id: "cutitem_003", cutId: "cut_003", order: 3, shotId: "shot_020_010", versionId: "version_020_010_v17", shotCode: "020_010", sourceIn: "00:01:02:00", sourceOut: "00:01:10:00", recordIn: "01:00:08:02", recordOut: "01:00:16:02", recordInFrame: 86594, recordOutFrame: 86786, duration: 192, transition: "C" },
    { id: "cutitem_004", cutId: "cut_003", order: 4, shotId: "shot_020_030", versionId: "version_020_030_v09", shotCode: "020_030", sourceIn: "00:00:06:12", sourceOut: "00:00:13:12", recordIn: "01:00:16:02", recordOut: "01:00:23:02", recordInFrame: 86786, recordOutFrame: 86954, duration: 168, transition: "C" },
  ];

  const localStorages = [
    { id: "storage_show", name: "Show NAS", code: "show", linuxPath: "/show", macPath: "/Volumes/Show", windowsPath: "S:\\\\show", root: "/show", active: true },
    { id: "storage_cache", name: "Review cache", code: "review-cache", linuxPath: "/mnt/review-cache", macPath: "/Volumes/ReviewCache", windowsPath: "R:\\\\review-cache", root: "/mnt/review-cache", active: true },
  ];

  const pipelineConfigs = [
    { id: "pipeline_basic", name: "Basic pipeline", mode: "basic", status: "active", source: "managed", version: "1.0.0", roots: ["storage_show"] },
    { id: "pipeline_default", name: "Advanced VFX config", mode: "advanced", status: "available", source: "git", version: "2026.08", roots: ["storage_show", "storage_cache"], environments: ["project", "asset", "shot", "user"] },
  ];

  const software = [
    { id: "software_maya", name: "Maya", version: "2026", executable: "maya", platform: "macOS / Windows / Linux", status: "configured" },
    { id: "software_nuke", name: "Nuke", version: "16", executable: "nuke", platform: "macOS / Windows / Linux", status: "configured" },
    { id: "software_rv", name: "RV / Open RV", version: "2026", executable: "rv", platform: "macOS / Windows / Linux", status: "optional" },
  ];

  const actionMenuItems = [
    { id: "ami_launch_task", name: "Launch in DCC", entityTypes: ["Task", "Shot", "Asset"], protocol: "shotgraph://launch", status: "configured" },
    { id: "ami_open_publish", name: "Open latest publish", entityTypes: ["PublishedFile", "Version"], protocol: "shotgraph://load", status: "configured" },
  ];

  const events = [
    { id: "event_001", eventType: "version.status.updated", entityType: "Version", entityId: "version_010_020_v08", createdAt: new Date(Date.now() - 3600000).toISOString(), actorId: "person_priya", payload: { status: "pending" } },
    { id: "event_002", eventType: "note.created", entityType: "Note", entityId: "note_001", createdAt: new Date(Date.now() - 3600000 * 3).toISOString(), actorId: "person_owen", payload: { subject: "Snow light is clipping on the left edge" } },
  ];

  const mediaAssets = versions.map((version, index) => ({
    id: `media_${version.id}`,
    versionId: version.id,
    projectId: project.id,
    name: version.fileName || `${version.code}.mov`,
    kind: version.mediaKind || "movie",
    source: version.mediaSource || "proxy",
    status: "ready",
    durationFrames: Number(version.frameCount || 120),
    viewedByIds: index % 3 === 0 ? ["person_maya"] : [],
    favoriteByIds: index === 0 ? ["person_maya"] : [],
    thumbnail: version.color,
  }));

  const reviewSessions = [
    { id: "review_session_dailies", name: "Monday dailies live review", playlistId: "playlist_dailies", hostId: "person_owen", participantIds: ["person_maya", "person_priya", "person_lucas"], mode: "collaboration", status: "live", currentVersionId: "version_010_020_v08", currentFrame: 1044, createdAt: now() },
  ];

  const workSchedules = [
    { id: "workweek_standard", name: "Standard production week", timezone: "America/Los_Angeles", days: [1, 2, 3, 4, 5], hoursPerDay: 8, holidays: [] },
  ];

  const appConfigs = [
    { id: "app_media", name: "Media App", type: "review", enabled: true, version: "1.0" },
    { id: "app_create", name: "Create", type: "workstation", enabled: true, version: "1.0" },
    { id: "app_publisher", name: "Publisher", type: "toolkit", enabled: true, version: "1.0" },
    { id: "app_loader", name: "Loader", type: "toolkit", enabled: true, version: "1.0" },
    { id: "app_rv", name: "RV / Open RV", type: "review-bridge", enabled: true, version: "2026" },
  ];

  const scripts = [
    { id: "script_event_worker", name: "Event worker", type: "webhook-consumer", status: "configured", entrypoint: "scripts/event-worker.py", schedule: "webhook" },
    { id: "script_cut_rescan", name: "Cut rescan", type: "editorial", status: "configured", entrypoint: "scripts/cut-rescan.py", schedule: "manual" },
  ];

  const validationRules = [
    { id: "validation_shot_code", entityType: "Shot", fieldCode: "code", rule: "required + unique", active: true },
    { id: "validation_task_dates", entityType: "Task", fieldCode: "dueDate", rule: "due date >= start date", active: true },
  ];

  return {
    schemaVersion: 1,
    currentUserId: "person_maya",
    activeProjectId: project.id,
    projects: [project],
    people,
    groups,
    clientUsers,
    departments,
    sequences,
    episodes: [{ id: "EP01", name: "Episode 01", code: "EP01" }, { id: "EP02", name: "Episode 02", code: "EP02" }],
    shots,
    assets,
    tasks,
    taskTemplates,
    versions,
    notes,
    playlists,
    timeLogs: tasks.filter((task) => task.loggedHours).map((task, index) => ({ id: `log_${index}`, taskId: task.id, personId: task.assigneeId, date: dateFromNow(-Math.min(index + 1, 10)), hours: task.loggedHours, description: "Production time" })),
    phases,
    milestones,
    bookings,
    publishes: [
      { id: "publish_001", name: "cave_entrance_comp", version: "v017", type: "Movie", path: "/show/nebula/ep01/comp/020_010/v017/cave_entrance.mov", entityId: "shot_020_010", ownerId: "person_priya", status: "published", createdAt: dateFromNow(-10), dependencies: 4 },
      { id: "publish_002", name: "icebreaker_asset", version: "v006", type: "Alembic", path: "/show/nebula/assets/icebreaker/publish/v006/icebreaker.abc", entityId: "asset_icecraft", ownerId: "person_lucas", status: "published", createdAt: dateFromNow(-14), dependencies: 2 },
      { id: "publish_003", name: "storm_library", version: "v005", type: "USD", path: "/show/nebula/assets/aurora/publish/v005/storm.usd", entityId: "asset_aurora", ownerId: "person_lucas", status: "pending", createdAt: dateFromNow(-2), dependencies: 0 },
    ],
    cuts: [{ id: "cut_003", name: "EP01 Cut 03", code: "EP01_CUT_003", revision: 3, fps: 24, status: "active", updatedAt: dateFromNow(-1), versionIds: ["version_010_010_v13", "version_020_010_v17"] }],
    cutItems,
    customEntities: [
      { id: "custom_turnover", name: "Turnover", plural: "Turnovers", icon: "send", recordCount: 8, status: "active" },
      { id: "custom_review_session", name: "Review Session", plural: "Review Sessions", icon: "video", recordCount: 12, status: "active" },
      { id: "custom_vendor_delivery", name: "Vendor Delivery", plural: "Vendor Deliveries", icon: "package", recordCount: 5, status: "active" },
    ],
    schemaFields: [
      { id: "field_status", code: "sg_status_list", name: "Status List", type: "Status", usedBy: "All production entities", origin: "System", required: true, options: ["ready", "queued", "wip", "pending", "changes", "ip", "review", "approved", "final", "hold", "done"] },
      { id: "field_cut_in", code: "sg_cut_in", name: "Cut In", type: "Number", usedBy: "Shot", origin: "Standard", validation: { min: 0 } },
      { id: "field_cut_out", code: "sg_cut_out", name: "Cut Out", type: "Number", usedBy: "Shot", origin: "Standard", validation: { min: 0 } },
      { id: "field_reviewers", code: "sg_reviewers", name: "Reviewers", type: "Multi-Entity", usedBy: "Version", origin: "Custom" },
      { id: "field_uploaded_movie", code: "sg_uploaded_movie", name: "Uploaded Movie", type: "File", usedBy: "Version", origin: "System" },
      { id: "field_vendor_delivery", code: "sg_vendor_delivery", name: "Vendor Delivery", type: "Entity", usedBy: "Shot, Asset", origin: "Custom" },
      { id: "field_task_progress", code: "sg_task_progress", name: "Task progress", type: "Formula", usedBy: "Shot, Asset", origin: "Custom", formula: "{completedTaskCount} / {taskCount} * 100", readOnly: true },
      { id: "field_latest_version", code: "sg_latest_version", name: "Latest version", type: "Query", usedBy: "Shot, Asset", origin: "Custom", query: { collection: "versions", filter: "parentId = current.id", orderBy: "versionNumber desc", limit: 1 } },
      { id: "field_review_thumbnail", code: "sg_review_thumbnail", name: "Review thumbnail", type: "Image", usedBy: "Shot, Asset", origin: "Custom", query: { collection: "versions", filter: "parentId = current.id", orderBy: "versionNumber desc", limit: 1 } },
    ],
    roles: [
      { id: "role_admin", name: "Administrator", description: "All site and production controls", users: 1, color: "#c9f36b" },
      { id: "role_manager", name: "Manager", description: "Broad production access", users: 1, color: "#73d6df" },
      { id: "role_artist", name: "Artist", description: "Assigned work and submissions", users: 3, color: "#aa96ff" },
      { id: "role_vendor", name: "Vendor", description: "Restricted project context", users: 1, color: "#f4c96b" },
    ],
    pages: [
      { id: "page_overview", name: "Production pulse", type: "Canvas", scope: "Project", shared: true, widgets: ["tasks", "gantt", "graph"], columns: [], filters: {}, sorts: [], groupBy: "" },
      { id: "page_overdue", name: "My overdue tasks", type: "List", scope: "Global", shared: false, entityType: "Task", widgets: ["grid"], columns: ["code", "name", "assigneeId", "dueDate", "status"], filters: { conditions: [{ field: "assigneeId", operator: "is", value: "$current_user" }, { field: "dueDate", operator: "less_than", value: "$today" }] }, sorts: [{ field: "dueDate", direction: "asc" }], groupBy: "status" },
      { id: "page_client", name: "Client review queue", type: "List", scope: "Project", shared: true, entityType: "Version", widgets: ["thumbnails", "fields"], columns: ["code", "name", "parentId", "status", "submittedAt"], filters: { conditions: [{ field: "status", operator: "in", value: "pending,changes" }] }, sorts: [{ field: "submittedAt", direction: "desc" }], groupBy: "status" },
    ],
    localStorages,
    pipelineConfigs,
    software,
    actionMenuItems,
    mediaAssets,
    reviewSessions,
    reviewNotes: [],
    comments: [],
    fileLinks: [],
    assetLinks: [{ id: "asset_link_icecraft", assetId: "asset_icecraft", projectId: project.id, sourceProjectId: project.id, relation: "library", status: "linked" }],
    taskSubmissions: [],
    appConfigs,
    workSchedules,
    validationRules,
    tags: [{ id: "tag_hero", name: "hero", color: "#c9f36b" }, { id: "tag_client", name: "client-review", color: "#aa96ff" }, { id: "tag_fx", name: "fx", color: "#ff8d73" }],
    scripts,
    oauthClients: [],
    oauthTokens: [],
    sessions: [],
    events,
    deliveries: [],
    attachments: [],
    scheduleScenarios: [],
    activities: [
      { id: "activity_1", type: "approval", actorId: "person_sam", text: "approved", target: "020_010 / v017", targetType: "Version", createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), color: "#c9f36b" },
      { id: "activity_2", type: "note", actorId: "person_owen", text: "left a note on", target: "010_020 / v008", targetType: "Version", createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), color: "#73d6df" },
      { id: "activity_3", type: "publish", actorId: "person_lucas", text: "published", target: "storm_library / v005", targetType: "Publish", createdAt: new Date(Date.now() - 3600000 * 9).toISOString(), color: "#aa96ff" },
      { id: "activity_4", type: "status", actorId: "person_priya", text: "moved", target: "020_030 / Glow composite", targetType: "Task", createdAt: new Date(Date.now() - 86400000).toISOString(), color: "#f4c96b" },
      { id: "activity_5", type: "playlist", actorId: "person_maya", text: "shared", target: "Client review / Cut 03", targetType: "Playlist", createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString(), color: "#ff8d73" },
    ],
    notifications: [
      { id: "notification_1", type: "note", title: "New note on 010_020 / v008", body: "Snow light is clipping on the left edge", read: false, createdAt: new Date(Date.now() - 3600000 * 3).toISOString(), route: "versions", targetId: "version_010_020_v08" },
      { id: "notification_2", type: "review", title: "Review requested", body: "Glow reveal / v009 is ready for your review", read: false, createdAt: new Date(Date.now() - 3600000 * 8).toISOString(), route: "versions", targetId: "version_020_030_v09" },
      { id: "notification_3", type: "schedule", title: "Dependency moved", body: "040_010 / Magnetic storm FX is now due next Friday", read: true, createdAt: new Date(Date.now() - 86400000).toISOString(), route: "schedule", targetId: "task_040_010_fx" },
      { id: "notification_4", type: "system", title: "Webhook delivery recovered", body: "review.note.created is healthy again", read: true, createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), route: "pipeline", targetId: "webhook_review" },
    ],
    settings: {
      dateFormat: "MMM d, yyyy",
      weekStartsOn: "Monday",
      reviewDefaultPlayer: "Review",
      resourceWarning: 85,
      resourceOverload: 105,
      emailNotifications: true,
      clientReviewDefaults: { password: true, expiryDays: 14, comments: true, sourceDownload: false },
      webhooks: [
        { id: "webhook_review", event: "review.note.created", endpoint: "Review notes", status: "healthy", lastDelivery: "2m ago" },
        { id: "webhook_version", event: "version.status.updated", endpoint: "Version status", status: "healthy", lastDelivery: "8m ago" },
        { id: "webhook_task", event: "task.updated", endpoint: "Task events", status: "warning", lastDelivery: "2h ago" },
      ],
      enabledEntities: ["Project", "Episode", "Sequence", "Shot", "Asset", "Task", "Version", "PublishedFile", "Note", "Playlist", "Cut", "Phase", "Milestone", "Booking"],
      sitePreferences: {
        locale: "en-US", dateFormat: "MMM d, yyyy", timeFormat: "12-hour", timeZone: "America/Los_Angeles",
        workDays: [1, 2, 3, 4, 5], security: { sessionHours: 12, ipAllowlist: [], mediaDownload: "role-controlled", sso: "not-configured" },
        notifications: { inApp: true, email: true, digest: "daily" }, navigation: { compact: false, showBeta: true },
        review: { defaultPlayer: "Review", liveReviewEnabled: true, clientNotesEnabled: true }, resource: { warning: 85, overload: 105 },
        auth: { provider: "local", ssoEnabled: false, scimEnabled: false },
      },
      workScheduleId: "workweek_standard",
    },
  };
}
