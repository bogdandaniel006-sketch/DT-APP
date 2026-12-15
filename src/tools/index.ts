import type { ToolId } from '../types'
import { createCompassTool } from './compassTool'
import { createDimensionTool } from './dimensionTool'
import { createBisectorTool, createParallelTool, createPerpendicularTool } from './constructionTools'
import { createEraserTool } from './eraserTool'
import { createInstrumentTool } from './instrumentTool'
import { createLineTool } from './lineTool'
import { createMeasureTool } from './measureTool'
import { createPointTool } from './pointTool'
import { createSelectTool } from './selectTool'
import { createTextTool } from './textTool'
import { createConicTool } from './conicTool'
import { createHatchTool } from './hatchTool'
import { createFreehandTool } from './freehandTool'
import { createFormatTool } from './formatTool'
import { createGroundLineTool, createHiddenTool, createReferralTool } from './dihedralTools'
import type { Tool } from './types'

export const createTools = (): Record<ToolId, Tool> => ({
  select: createSelectTool(),
  point: createPointTool(),
  line: createLineTool(),
  perpendicular: createPerpendicularTool(),
  parallel: createParallelTool(),
  bisector: createBisectorTool(),
  compass: createCompassTool('circle'),
  arc: createCompassTool('arc'),
  escuadra: createInstrumentTool('escuadra'),
  cartabon: createInstrumentTool('cartabon'),
  'measure-distance': createMeasureTool('distance'),
  'measure-angle': createMeasureTool('angle'),
  dimension: createDimensionTool(),
  text: createTextTool(),
  hatch: createHatchTool(),
  conic: createConicTool(),
  freehand: createFreehandTool(),
  format: createFormatTool(),
  groundline: createGroundLineTool(),
  referral: createReferralTool(),
  hidden: createHiddenTool(),
  eraser: createEraserTool(),
})

export const DRAWING_TOOLS: readonly ToolId[] = ['line', 'perpendicular', 'parallel', 'bisector', 'compass', 'arc', 'conic', 'escuadra', 'cartabon']
