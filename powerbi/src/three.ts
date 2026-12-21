// @ts-nocheck
/* Só as peças do Three.js que o pátio usa, para não levar os carregadores de arquivos, que têm código de rede.
   A pasta .three é gerada por scripts/prepare-three.mjs. */
export { AmbientLight } from "../.three/lights/AmbientLight.js";
export { DirectionalLight } from "../.three/lights/DirectionalLight.js";
export { PointLight } from "../.three/lights/PointLight.js";
export { PerspectiveCamera } from "../.three/cameras/PerspectiveCamera.js";
export { BufferGeometry } from "../.three/core/BufferGeometry.js";
export { Raycaster } from "../.three/core/Raycaster.js";
export { BoxGeometry } from "../.three/geometries/BoxGeometry.js";
export { CylinderGeometry } from "../.three/geometries/CylinderGeometry.js";
export { PlaneGeometry } from "../.three/geometries/PlaneGeometry.js";
export { TorusGeometry } from "../.three/geometries/TorusGeometry.js";
export { LineBasicMaterial } from "../.three/materials/LineBasicMaterial.js";
export { MeshBasicMaterial } from "../.three/materials/MeshBasicMaterial.js";
export { MeshStandardMaterial } from "../.three/materials/MeshStandardMaterial.js";
export { SpriteMaterial } from "../.three/materials/SpriteMaterial.js";
export { Color } from "../.three/math/Color.js";
export { Vector2 } from "../.three/math/Vector2.js";
export { Vector3 } from "../.three/math/Vector3.js";
export { Group } from "../.three/objects/Group.js";
export { Line } from "../.three/objects/Line.js";
export { Mesh } from "../.three/objects/Mesh.js";
export { Sprite } from "../.three/objects/Sprite.js";
export { WebGLRenderer } from "../.three/renderers/WebGLRenderer.js";
export { Fog } from "../.three/scenes/Fog.js";
export { Scene } from "../.three/scenes/Scene.js";
export { CanvasTexture } from "../.three/textures/CanvasTexture.js";
