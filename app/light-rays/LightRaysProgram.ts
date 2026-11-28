import { LIGHT_RAYS_FRAGMENT_SHADER, LIGHT_RAYS_VERTEX_SHADER } from './LightRaysShaders'

// Compiles and links the light rays' shaders, from Vue Bits' Light Rays (see LICENSE.md in this folder).

export interface LightRaysProgram {
  program: WebGLProgram
  uniformLocations: Record<string, WebGLUniformLocation | null>
}

const compileLightRaysShader = (gl: WebGL2RenderingContext, shaderType: number, shaderSource: string) => {
  const shader = gl.createShader(shaderType)
  if (!shader) return null
  gl.shaderSource(shader, shaderSource)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

// Every active uniform's location, by name (an array uniform under its name without `[0]`).
const readLightRaysUniformLocations = (gl: WebGL2RenderingContext, program: WebGLProgram) => {
  const uniformLocations: LightRaysProgram['uniformLocations'] = {}
  const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
  for (let index = 0; index < uniformCount; index++) {
    const uniformInfo = gl.getActiveUniform(program, index)
    if (uniformInfo) {
      uniformLocations[uniformInfo.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, uniformInfo.name)
    }
  }
  return uniformLocations
}

export const linkLightRaysProgram = (gl: WebGL2RenderingContext): LightRaysProgram | null => {
  const vertexShader = compileLightRaysShader(gl, gl.VERTEX_SHADER, LIGHT_RAYS_VERTEX_SHADER)
  const fragmentShader = compileLightRaysShader(gl, gl.FRAGMENT_SHADER, LIGHT_RAYS_FRAGMENT_SHADER)
  const program = vertexShader && fragmentShader ? gl.createProgram() : null
  if (!vertexShader || !fragmentShader || !program) {
    if (vertexShader) gl.deleteShader(vertexShader)
    if (fragmentShader) gl.deleteShader(fragmentShader)
    return null
  }
  gl.attachShader(program, vertexShader)
  gl.attachShader(program, fragmentShader)
  gl.linkProgram(program)
  gl.deleteShader(vertexShader)
  gl.deleteShader(fragmentShader)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  return { program, uniformLocations: readLightRaysUniformLocations(gl, program) }
}
