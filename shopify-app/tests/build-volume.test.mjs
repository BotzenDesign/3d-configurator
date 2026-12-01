import test from "node:test";
import assert from "node:assert/strict";
import {
  settingKeys,
  parseBuildVolumeRows,
  validateBuildVolumeInput,
  checkModelFitsBuildVolume,
} from "../app/lib/build-volume.js";

test("creates exactly six distinct keys", () => {
  assert.equal(settingKeys().length, 6);
  assert.equal(new Set(settingKeys()).size, 6);
});

test("validates and converts dimensions for either printer technology", () => {
  assert.deepEqual(validateBuildVolumeInput("FDM", {x:"220.5",y:"200",z:250}), {x:220.5,y:200,z:250});
  assert.deepEqual(validateBuildVolumeInput("SLA", {x:145,y:145,z:175}), {x:145,y:145,z:175});
  assert.throws(() => validateBuildVolumeInput("FDM", {x:0,y:100,z:100}), /X must be between/);
  assert.throws(() => validateBuildVolumeInput("FDM", {x:"",y:100,z:100}), /Enter a X/);
  assert.throws(() => validateBuildVolumeInput("SLS", {x:1,y:2,z:3}), /FDM or SLA/);
  assert.throws(() => validateBuildVolumeInput("FDM", {x:"Infinity",y:2,z:3}), /X must be between/);
});

test("reads sparse settings without inventing default machine dimensions", () => {
  const actual = parseBuildVolumeRows([
    {key:"build_volume_fdm_x_mm", value:"220"},
    {key:"build_volume_sla_z_mm", value:"175"},
  ]);
  assert.equal(actual.FDM.x, 220);
  assert.equal(actual.FDM.y, null);
  assert.equal(actual.SLA.z, 175);
  assert.equal(actual.SLA.x, null);
});

test("checks bounding-box axes independently", () => {
  const build = {x:220,y:220,z:250};
  assert.deepEqual(checkModelFitsBuildVolume({x:200,y:200,z:240},build), {fits:true,oversizedAxes:[]});
  assert.deepEqual(checkModelFitsBuildVolume({x:230,y:200,z:270},build), {fits:false,oversizedAxes:["x","z"]});
  assert.equal(checkModelFitsBuildVolume({x:100,y:100,z:100},{x:null,y:220,z:250}), null);
});
